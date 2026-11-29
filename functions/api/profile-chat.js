const DEFAULT_MODEL = 'gemini-2.5-flash';
const MAX_INPUT_CHARS = 420;
const MAX_HISTORY_TURNS = 4;
const MAX_OUTPUT_TOKENS = 220;

const profileContext = `
김용탁 프로필 문맥:
- AWS Cloud Support Engineer II / Analytics. Amazon OpenSearch, Kinesis, QuickSight 고객 기술 지원.
- Amazon OpenSearch Service L3 SME (사내 Tier-3 인증). 전 세계 sev2~sev5 escalation 처리, 대규모 OpenSearch 클러스터 안정화, shard, master node, ingestion, dashboard/console 이슈 대응.
- Kiro 기반 CHBP Monitor(Case Handling Best Practice Monitoring) 개발 — 케이스·escalation 티켓의 핸들링 기준 이탈·업데이트 누락 탐지, 매니저 요약·엔지니어 개인 알림. Quality Culture Board Story Award(2026.11).
- AWS Countdown Premium(CDP) 리전 마이그레이션 OpenSearch 담당 (복제 계획 대조, 테스트 재현 중 공개 문서 오류 발견, 프로덕션 컷오버 서버 오류 0건, 2026.11 종료).
- 주요 인정: Amazon OpenSearch Service SME(사내 Tier-3, 2023.05), Cloud Support Engineer II 승급(2023.10), AWSome All-Star(2024.12), APJ Area of the Year(2025.02), APJ Top ~100 Kiro/Q CLI Power User(2025.12), AWS Certified Solutions Architect - Associate(2026.02), Quality Culture Board Story Award(2026.11).
- 10년 이상 모바일, 백엔드, 데이터 플랫폼, 클라우드 지원 경력.
- CJ 올리브네트웍스 Data Platform Senior Engineer. CP4D/OpenShift 마이그레이션, Solr, MongoDB, Redis, Impala, Hive, MariaDB.
- G.Bike SW Engineer. CTO와 2인 개발 체제로 블루투스 자전거 플랫폼을 해외 스쿠터 API 기반으로 마이그레이션, 운전면허 검증, 관리자 앱(지매니) 최초 구축.
- 팀노바에서 Popiece Android 운영과 iOS 버전 최초 개발·출시. 디오텍, 디지탈아리아에서 OCR, 영상처리, 3D GUI, 국책과제 PM 경험.
- 대표 AI workflow 작업: claude-resume, codex-resume, linkedin-posting-mcp, support-agent/MCP 자동화.
- 학력: 한양대학교 대학원 컴퓨터공학과 석사(2010.03~2012.02, 4.14/4.50), 한국산업기술대학교 컴퓨터공학과 학사(2006.03~2010.02, 4.24/4.5), 동북고등학교.
`.trim();

function json(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function compactHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-(MAX_HISTORY_TURNS * 2))
    .map((message) => ({
      role: message?.role === 'user' ? 'user' : 'assistant',
      content: String(message?.content ?? '').slice(0, MAX_INPUT_CHARS),
    }));
}

function extractResponseText(payload) {
  const chunks = [];
  for (const candidate of payload.candidates ?? []) {
    for (const part of candidate.content?.parts ?? []) {
      if (typeof part.text === 'string') chunks.push(part.text);
    }
  }
  return chunks.join('\n').trim();
}

function toGeminiContents(history, question) {
  const contents = history.map((message) => ({
    role: message.role === 'user' ? 'user' : 'model',
    parts: [{ text: message.content }],
  }));
  contents.push({
    role: 'user',
    parts: [{ text: question }],
  });
  return contents;
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch {
    return json(400, { error: 'invalid json' });
  }

  const question = String(body.question ?? '').trim().slice(0, MAX_INPUT_CHARS);
  if (!question) {
    return json(400, { error: 'question is required' });
  }

  const apiKey = context.env.GEMINI_PROFILE_API_KEY;
  if (!apiKey) {
    return json(503, { error: 'GEMINI_PROFILE_API_KEY is not configured' });
  }

  const history = compactHistory(body.history);
  const model = context.env.PROFILE_CHAT_MODEL ?? DEFAULT_MODEL;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text:
            'You answer as a concise Korean profile assistant for Yongtak Kim. Use only the supplied profile context and conversation. If the context is insufficient, say that the public profile does not include enough detail. Do not invent employers, dates, schools, awards, or private facts.\n\n' +
            profileContext,
        }],
      },
      contents: toGeminiContents(history, question),
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    return json(response.status, { error: error.slice(0, 300) });
  }

  const payload = await response.json();
  const answer = extractResponseText(payload);
  if (!answer) {
    return json(502, { error: 'empty model response' });
  }

  return json(200, {
    answer,
    source: 'gemini-generate-content',
    limits: {
      maxInputChars: MAX_INPUT_CHARS,
      maxHistoryTurns: MAX_HISTORY_TURNS,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  });
}

export function onRequest() {
  return json(405, { error: 'method not allowed' });
}
