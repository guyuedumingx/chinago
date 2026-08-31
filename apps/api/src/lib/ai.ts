import type { Env } from '../env';
import type { ExtractedClues } from '../types';
import { asJsonObject } from './json';

const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';

const stringArray = { type: 'array', items: { type: 'string' }, maxItems: 8 } as const;
const extractionSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    query: { type: 'string' },
    namesZh: stringArray,
    namesLatin: stringArray,
    branchHints: stringArray,
    cityHints: stringArray,
    districtHints: stringArray,
    landmarks: stringArray,
    categoryHints: stringArray,
    addressFragments: stringArray,
    visiblePhone: { type: ['string', 'null'] },
    sourceLanguage: { type: 'string' },
    extractionConfidence: { type: 'number', minimum: 0, maximum: 1 }
  },
  required: [
    'query', 'namesZh', 'namesLatin', 'branchHints', 'cityHints', 'districtHints',
    'landmarks', 'categoryHints', 'addressFragments', 'visiblePhone',
    'sourceLanguage', 'extractionConfidence'
  ]
};

export async function extractPlaceClues(
  env: Env,
  input: { kind: 'text' | 'link' | 'image'; text?: string; imageDataUrl?: string }
): Promise<ExtractedClues> {
  const system = `Extract only place-identification clues for a real place in mainland China. Return strict JSON matching the schema. Preserve Chinese text. Put city and district hints in Chinese when known. Use empty arrays or null when evidence is absent. Never invent an address, branch, phone, landmark, or category. The query must be a concise structured-place search query based only on visible/provided clues.`;
  const userText = input.kind === 'link'
    ? `The server does not fetch this URL for security. Extract only useful public text visible in the URL itself: ${input.text ?? ''}`
    : input.text || 'No readable source text was provided.';
  const content: unknown = input.imageDataUrl
    ? [
        { type: 'image_url', image_url: { url: input.imageDataUrl } },
        { type: 'text', text: `${userText}\nExtract only clues actually visible in the source.` }
      ]
    : userText;

  const raw = await env.AI.run(env.AI_MODEL || DEFAULT_MODEL, {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content }
    ],
    response_format: { type: 'json_schema', json_schema: extractionSchema },
    temperature: 0,
    max_completion_tokens: 700
  } as never);

  return sanitizeClues(asJsonObject<ExtractedClues>(raw));
}

function sanitizeClues(value: ExtractedClues): ExtractedClues {
  const arrays = [
    'namesZh', 'namesLatin', 'branchHints', 'cityHints', 'districtHints',
    'landmarks', 'categoryHints', 'addressFragments'
  ] as const;
  const sanitized = { ...value };
  for (const key of arrays) {
    sanitized[key] = Array.isArray(value[key])
      ? value[key].filter((item): item is string => typeof item === 'string' && Boolean(item.trim())).slice(0, 8)
      : [];
  }
  sanitized.query = typeof value.query === 'string' ? value.query.trim().slice(0, 160) : '';
  sanitized.visiblePhone = typeof value.visiblePhone === 'string' ? value.visiblePhone.slice(0, 40) : null;
  sanitized.sourceLanguage = typeof value.sourceLanguage === 'string' ? value.sourceLanguage.slice(0, 40) : 'unknown';
  sanitized.extractionConfidence = clamp(Number(value.extractionConfidence));
  return sanitized;
}

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}
