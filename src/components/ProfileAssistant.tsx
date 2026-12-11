import { useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE_INDEX } from '../lib/profile-index.js';

type Entry = {
  id: string;
  group: string;
  title: string;
  keywords: string[];
  answer: string;
  link?: { href: string; label: string };
  followUps?: string[];
};

type Message =
  | { role: 'user'; text: string }
  | { role: 'assistant'; entryIds: string[]; text?: string };

const INDEX = PROFILE_INDEX as Entry[];

const STOP_WORDS = new Set([
  '뭐', '뭐야', '뭔데', '뭐지', '알려줘', '알려', '해줘', '보여줘', '어떤', '어떻게', '있어', '있나', '인가',
  '무엇', '정리', '설명', '대해', '관해', '그리고', '혹시', '좀', '더', '제일', '가장', 'what', 'who', 'which',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'about', 'me', 'tell', 'show', 'any', 'and', 'of', 'to', 'in',
  'for', 'on', 'you', 'your', 'please', 'do', 'does', 'did', 'can', 'could', 'would', 'i', 'my',
]);

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s·.\-_/(),?!'"~]/g, '');
}

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

function tokenize(query: string) {
  return query
    .toLowerCase()
    .split(/[\s,./?!'"()~·|]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))
    .map(normalize)
    .filter((token) => token.length >= 2);
}

function scoreEntry(entry: Entry, token: string) {
  let best = 0;
  const title = normalize(entry.title);
  const answer = normalize(entry.answer);

  for (const keyword of entry.keywords) {
    const key = normalize(keyword);
    if (!key) continue;
    if (key === token) best = Math.max(best, 6);
    else if (key.includes(token)) best = Math.max(best, 4);
    else if (token.includes(key) && key.length >= 2) best = Math.max(best, 3.5);
    else if (token.length >= 4 && key.length >= 4 && levenshtein(key, token) <= 1) best = Math.max(best, 3);
  }

  if (best < 2 && title.includes(token)) best = 2;
  if (best < 1 && answer.includes(token) && token.length >= 3) best = 1;

  return best;
}

function search(query: string) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const scored = INDEX.map((entry) => {
    const score = tokens.reduce((total, token) => total + scoreEntry(entry, token), 0);
    return { entry, score };
  })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 2).map((item) => item.entry.id);
}

const ENTRY_BY_ID = new Map(INDEX.map((entry) => [entry.id, entry]));

const STARTER_PROMPTS = ['한 줄 요약', 'CHBP Advisor가 뭐야?', 'CDP 마이그레이션', '지바이크에서는?', '수상 이력', '석사 학력'];

const DEFAULT_FOLLOW_UPS = ['한 줄 요약', '대표 프로젝트 알려줘', 'AWS 수상 이력 보여줘', '기술 스택'];

const MESSAGE_LIMIT = 40;
const AI_TIMEOUT_MS = 15000;

/**
 * Asks the optional server endpoint (/api/profile-chat, Workers AI or Gemini).
 * Returns null on any problem so the caller can fall back to the local index.
 */
async function askServer(question: string, history: Message[]): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const payload = history
      .filter((message) => message.text)
      .slice(-8)
      .map((message) => ({ role: message.role, content: message.text as string }));

    const response = await fetch('/api/profile-chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, history: payload }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const body = await response.json();
    const answer = typeof body?.answer === 'string' ? body.answer.trim() : '';
    return answer || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default function ProfileAssistant() {
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      entryIds: ['profile'],
      text: '이력과 프로젝트를 클라이언트에서 바로 검색합니다. 회사, 기술, 수상, 학력 중 궁금한 단어를 그대로 입력해 보세요.',
    },
  ]);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const target = thread.scrollHeight - thread.clientHeight;
    if (target <= 0) return;
    thread.scrollTo({ top: target, behavior: 'smooth' });
  }, [messages]);

  const followUps = useMemo(() => {
    const last = messages[messages.length - 1];
    if (!last || last.role !== 'assistant') return DEFAULT_FOLLOW_UPS;
    const collected = last.entryIds
      .map((id) => ENTRY_BY_ID.get(id))
      .flatMap((entry) => entry?.followUps ?? []);
    return [...new Set(collected)].slice(0, 4);
  }, [messages]);

  const ask = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || pending) return;

    const history = messages;
    setMessages((current) => [...current, { role: 'user', text: trimmed }].slice(-MESSAGE_LIMIT));
    setQuestion('');

    const answerLocally = () => {
      const matched = search(trimmed);
      const reply: Message = matched.length
        ? { role: 'assistant', entryIds: matched }
        : {
            role: 'assistant',
            entryIds: [],
            text: '정확히 일치하는 항목을 찾지 못했습니다. 회사 이름(지바이크, CJ, DioTek), 기술(OpenSearch, OCR, OpenShift), 제도(수상, 학력)처럼 한 단어로 다시 물어봐 주세요.',
          };
      setMessages((current) => [...current, reply].slice(-MESSAGE_LIMIT));
    };

    setPending(true);
    askServer(trimmed, history)
      .then((answer) => {
        if (answer) {
          setMessages((current) =>
            [...current, { role: 'assistant', entryIds: [], text: answer } as Message].slice(-MESSAGE_LIMIT),
          );
        } else {
          answerLocally();
        }
      })
      .catch(answerLocally)
      .finally(() => {
        setPending(false);
        requestAnimationFrame(() => inputRef.current?.focus());
      });
  };

  const reset = () => {
    setMessages([
      {
        role: 'assistant',
        entryIds: ['profile'],
        text: '이력과 프로젝트를 클라이언트에서 바로 검색합니다. 회사, 기술, 수상, 학력 중 궁금한 단어를 그대로 입력해 보세요.',
      },
    ]);
    setQuestion('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <section className="profile-assistant" aria-label="Profile Q&amp;A">
      <div className="assistant-header">
        <div>
          <span>Profile Q&amp;A</span>
          <strong>이력·프로젝트 즉시 검색</strong>
        </div>
        <small>서버 없이 즉시 검색</small>
      </div>

      <div className="assistant-thread" ref={threadRef} role="log" aria-live="polite">
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <div className="assistant-message user" key={`user-${index}`}>
              <span className="assistant-label">YOU</span>
              <p>{message.text}</p>
            </div>
          ) : (
            <div className="assistant-message profile" key={`profile-${index}`}>
              <span className="assistant-label">PROFILE</span>
              {message.text && <p className="answer-text">{message.text}</p>}
              {message.entryIds.map((id) => {
                const entry = ENTRY_BY_ID.get(id);
                if (!entry) return null;
                return (
                  <div className="answer-block" key={`${id}-${index}`}>
                    <h4 className="answer-title">{entry.title}</h4>
                    <p className="answer-text">{entry.answer}</p>
                    {entry.link && (
                      <a className="answer-link" href={entry.link.href}>
                        {entry.link.label} →
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          ),
        )}
        {pending && (
          <div className="assistant-message profile">
            <span className="assistant-label">PROFILE</span>
            <p className="answer-text">답변을 작성하는 중…</p>
          </div>
        )}
      </div>

      {followUps.length > 0 && (
        <div className="assistant-prompts" aria-label="Suggested follow-up questions">
          {followUps.map((prompt) => (
            <button type="button" key={prompt} onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        className="assistant-composer"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <label className="assistant-input-label" htmlFor="profile-question">
          질문 입력
        </label>
        <div className="assistant-input-row">
          <textarea
            id="profile-question"
            ref={inputRef}
            rows={2}
            maxLength={240}
            value={question}
            placeholder="예: OpenSearch, 지바이크, 수상 이력, 석사"
            onChange={(event) => setQuestion(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                ask(question);
              }
            }}
          />
          <button type="submit" className="assistant-send" disabled={pending}>
            {pending ? '작성 중…' : '검색'}
          </button>
        </div>
        <div className="assistant-actions">
          <span className="assistant-hint">Enter로 검색 · Shift+Enter 줄바꿈</span>
          <button type="button" className="secondary-button" onClick={reset}>대화 지우기</button>
        </div>
      </form>

      {messages.length <= 1 && (
        <div className="assistant-starters" aria-label="Example questions">
          {STARTER_PROMPTS.map((prompt) => (
            <button type="button" className="starter-chip" key={prompt} onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
