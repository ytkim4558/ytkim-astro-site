/**
 * Profile Q&A endpoint.
 *
 * Provider: Workers AI binding `AI` only (no API key, runs in the Cloudflare
 * account). The old Gemini fallback was removed with its key. Without the
 * binding it returns 503 and the island on /profile/ answers from its local index.
 */
export const prerender = false;

import { env } from 'cloudflare:workers';
import { PROFILE_INDEX } from '../../lib/profile-index.js';

// llama-3.1-8b-instruct was retired from the Workers AI catalog on 2026-05-30;
// gemma-4-26b-a4b-it is an active text-generation model with the messages API.
const DEFAULT_AI_MODEL = '@cf/google/gemma-4-26b-a4b-it';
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

  if (!ai) {
    return json(503, { error: 'no profile chat provider is configured', fallback: 'local-index' });
  }

  const model = env?.PROFILE_CHAT_MODEL || DEFAULT_AI_MODEL;
  try {
    const answer = await answerWithWorkersAi(ai, model, question, history);
    if (answer) return json(200, { answer, source: 'workers-ai', model });
  } catch (error) {
    console.warn('[profile-chat] workers ai call failed', error);
  }

  return json(502, { error: 'no model answered', fallback: 'local-index' });
}

export function ALL() {
  return json(405, { error: 'method not allowed' });
}
