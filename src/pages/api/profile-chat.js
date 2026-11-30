/**
 * Profile Q&A endpoint.
 *
 * Provider order:
 *   1. Workers AI binding `AI` (no API key, runs in the Cloudflare account)
 *   2. Google AI Studio key in GEMINI_PROFILE_API_KEY (the previous setup)
 *   3. 503 — the island on /profile/ then answers from its local index
 */
export const prerender = false;

import { env } from 'cloudflare:workers';
import { PROFILE_INDEX } from '../../lib/profile-index.js';

// llama-3.1-8b-instruct was retired from the Workers AI catalog on 2026-05-30;
// gemma-4-26b-a4b-it is an active text-generation model with the messages API.
const DEFAULT_AI_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const MAX_INPUT_CHARS = 420;
const MAX_HISTORY_TURNS = 4;
const MAX_OUTPUT_TOKENS = 1200; // reasoning models spend tokens before the answer

const SYSTEM_PROMPT = [
  'You are a concise Korean profile assistant for Yongtak Kim (김용탁), a cloud support engineer.',
  'Answer only from the profile context and the conversation.',
  'If the context is insufficient, say the public profile does not include enough detail.',
  'Never invent employers, dates, schools, awards, or private facts.',
  'Answer in Korean, in at most 4 short sentences, and write plain text without markdown.',
].join(' ');

function profileContext() {
  return PROFILE_INDEX.map((entry) => `[${entry.group}] ${entry.title}\n${entry.answer}`).join('\n\n');
}

function json(status, payload, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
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
    }))
    .filter((message) => message.content.trim().length > 0);
}

function extractGeminiText(payload) {
  const chunks = [];
  for (const candidate of payload?.candidates ?? []) {
    for (const part of candidate?.content?.parts ?? []) {
      if (typeof part?.text === 'string') chunks.push(part.text);
    }
  }
  return chunks.join('\n').trim();
}

async function answerWithWorkersAi(ai, model, question, history) {
  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${profileContext()}` },
    ...history.map((message) => ({ role: message.role, content: message.content })),
    { role: 'user', content: question },
  ];

  const result = await ai.run(model, {
    messages,
    max_tokens: MAX_OUTPUT_TOKENS,
    temperature: 0.4,
  });

  // Newer Workers AI text models answer in OpenAI chat.completion shape
  // ({ choices: [{ message: { content } }] }) instead of { response }.
  const choice = result?.choices?.[0]?.message;
  const answer = typeof result === 'string'
    ? result
    : typeof result?.response === 'string'
      ? result.response
      : typeof choice?.content === 'string' && choice.content
        ? choice.content
        : typeof choice?.reasoning_content === 'string'
          ? choice.reasoning_content
          : '';
  return answer.trim();
}

async function answerWithGemini(apiKey, model, question, history) {
  const contents = history.map((message) => ({
    role: message.role === 'user' ? 'user' : 'model',
    parts: [{ text: message.content }],
  }));
  contents.push({ role: 'user', parts: [{ text: question }] });

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\n${profileContext()}` }] },
      contents,
      generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.4 },
    }),
  });

  if (!response.ok) return '';
  return extractGeminiText(await response.json());
}

export async function POST({ request }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'invalid json' });
  }

  const question = String(body?.question ?? '').trim().slice(0, MAX_INPUT_CHARS);
  if (!question) return json(400, { error: 'question is required' });

  const history = compactHistory(body?.history);
  const ai = env?.AI;
  const geminiKey = env?.GEMINI_PROFILE_API_KEY;

  if (!ai && !geminiKey) {
    return json(503, { error: 'no profile chat provider is configured', fallback: 'local-index' });
  }

  // Each provider gets its own try: a retired model id or an outage on one
  // provider must not stop the next one from answering.
  if (ai) {
    const model = env?.PROFILE_CHAT_MODEL || DEFAULT_AI_MODEL;
    try {
      const answer = await answerWithWorkersAi(ai, model, question, history);
      if (answer) return json(200, { answer, source: 'workers-ai', model });
    } catch (error) {
      console.warn('[profile-chat] workers ai call failed', error);
    }
  }

  if (geminiKey) {
    const model = env?.GEMINI_PROFILE_MODEL || DEFAULT_GEMINI_MODEL;
    try {
      const answer = await answerWithGemini(geminiKey, model, question, history);
      if (answer) return json(200, { answer, source: 'gemini-generate-content', model });
    } catch (error) {
      console.warn('[profile-chat] gemini call failed', error);
    }
  }

  return json(502, { error: 'no model answered', fallback: 'local-index' });
}

export function ALL() {
  return json(405, { error: 'method not allowed' });
}
