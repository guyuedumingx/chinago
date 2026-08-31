import type { Env } from '../env';
import type { AmapPoi, ExtractedClues, PlaceResult, VerificationLevel } from '../types';
import { asJsonObject } from './json';

const MODEL = '@cf/google/gemma-4-26b-a4b-it';

const extractionSchema = {
  type: 'object',
  properties: {
    query: { type: 'string' },
    nameZh: { type: ['string', 'null'] },
    nameEn: { type: ['string', 'null'] },
    branchHint: { type: ['string', 'null'] },
    cityZh: { type: ['string', 'null'] },
    cityEn: { type: ['string', 'null'] },
    districtHint: { type: ['string', 'null'] },
    category: { type: ['string', 'null'] },
    context: { type: ['string', 'null'] }
  },
  required: ['query', 'nameZh', 'nameEn', 'branchHint', 'cityZh', 'cityEn', 'districtHint', 'category', 'context']
};

export async function extractPlaceClues(
  env: Env,
  input: { kind: 'text' | 'link' | 'image'; text?: string; imageDataUrl?: string; pagePreview?: string | null }
): Promise<ExtractedClues> {
  const system = `You extract place-identification clues for an international traveler trying to find a REAL place in mainland China. The goal is entity resolution, not travel advice. Preserve Chinese characters exactly when visible. Infer a concise AMap search query. If a branch or city is uncertain, use null. cityZh must be Chinese when known. Never invent an exact address.`;

  const text = [
    input.text ? `User input: ${input.text}` : '',
    input.pagePreview ? `Public page preview: ${input.pagePreview}` : ''
  ].filter(Boolean).join('\n\n');

  const userContent: unknown = input.imageDataUrl
    ? [
        { type: 'image_url', image_url: { url: input.imageDataUrl } },
        { type: 'text', text: `${text}\n\nExtract the Chinese place clues visible in this source.` }
      ]
    : text || 'No readable source text was provided.';

  const raw = await env.AI.run(MODEL, {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userContent }
    ],
    response_format: {
      type: 'json_schema',
      json_schema: extractionSchema
    },
    temperature: 0.1,
    max_completion_tokens: 600
  } as never);

  return asJsonObject<ExtractedClues>(raw);
}

type RankedCandidate = {
  index: number;
  confidence: number;
  nameEn: string;
  branch: string | null;
  reason: string;
};

export async function rankAmapCandidates(
  env: Env,
  clues: ExtractedClues,
  candidates: AmapPoi[]
): Promise<RankedCandidate | null> {
  if (!candidates.length) return null;

  if (candidates.length === 1) {
    return {
      index: 0,
      confidence: clues.nameZh && normalize(candidates[0]!.name).includes(normalize(clues.nameZh)) ? 0.92 : 0.78,
      nameEn: clues.nameEn || candidates[0]!.name,
      branch: clues.branchHint,
      reason: 'Single structured POI candidate.'
    };
  }

  const schema = {
    type: 'object',
    properties: {
      index: { type: 'integer', minimum: 0, maximum: candidates.length - 1 },
      confidence: { type: 'number', minimum: 0, maximum: 1 },
      nameEn: { type: 'string' },
      branch: { type: ['string', 'null'] },
      reason: { type: 'string' }
    },
    required: ['index', 'confidence', 'nameEn', 'branch', 'reason']
  };

  const raw = await env.AI.run(MODEL, {
    messages: [
      {
        role: 'system',
        content: 'Resolve the user clues to exactly one structured AMap POI candidate. Prefer matching Chinese names, branch hints, city/district, and visible context. Do not reward popularity. Lower confidence aggressively when multiple branches remain plausible.'
      },
      {
        role: 'user',
        content: JSON.stringify({ clues, candidates: candidates.slice(0, 10) })
      }
    ],
    response_format: { type: 'json_schema', json_schema: schema },
    temperature: 0,
    max_completion_tokens: 400
  } as never);

  return asJsonObject<RankedCandidate>(raw);
}

export function buildPlaceResult(
  clues: ExtractedClues,
  candidates: AmapPoi[],
  ranked: RankedCandidate | null
): PlaceResult {
  const createdAt = new Date().toISOString();

  if (!ranked || !candidates[ranked.index]) {
    const nameZh = clues.nameZh || clues.query || '未确认地点';
    const city = clues.cityEn || clues.cityZh || 'China';
    return {
      id: crypto.randomUUID(),
      nameEn: clues.nameEn || clues.query || 'Unverified China place',
      nameZh,
      branch: clues.branchHint,
      city,
      district: clues.districtHint,
      addressZh: '尚未通过结构化地图数据验证',
      addressEn: 'Not yet verified against a structured map provider.',
      category: clues.category,
      confidence: 0.48,
      verification: 'ai-only',
      latitude: null,
      longitude: null,
      amapPoiId: null,
      taxiText: `请帮我确认这个地点：${nameZh}${clues.branchHint ? `（${clues.branchHint}）` : ''}。`,
      sourceSummary: clues.context || 'AI extracted clues only; exact POI could not be verified.',
      createdAt
    };
  }

  const poi = candidates[ranked.index]!;
  const [longitude, latitude] = parseLocation(poi.location);
  const branch = ranked.branch || extractBranch(poi.name);
  const verification: VerificationLevel = ranked.confidence >= 0.78 ? 'verified-poi' : 'candidate';
  const city = clues.cityEn || cleanAdminName(poi.cityname) || clues.cityZh || cleanAdminName(poi.pname) || 'China';
  const district = cleanAdminName(poi.adname) || clues.districtHint;

  return {
    id: `amap:${poi.id}`,
    nameEn: ranked.nameEn || clues.nameEn || poi.name,
    nameZh: stripBranch(poi.name),
    branch,
    city,
    district,
    addressZh: [poi.pname, poi.cityname, poi.adname, poi.address].filter(Boolean).join(''),
    addressEn: null,
    category: clues.category || poi.type || null,
    confidence: clamp(ranked.confidence),
    verification,
    latitude,
    longitude,
    amapPoiId: poi.id,
    taxiText: `请带我去：${poi.name}，${[poi.pname, poi.cityname, poi.adname, poi.address].filter(Boolean).join('')}。`,
    sourceSummary: ranked.reason,
    createdAt
  };
}

function normalize(value: string) {
  return value.replace(/[\s（）()·\-—_]/g, '').toLowerCase();
}

function parseLocation(value?: string): [number | null, number | null] {
  if (!value) return [null, null];
  const [lon, lat] = value.split(',').map(Number);
  return Number.isFinite(lon) && Number.isFinite(lat) ? [lon!, lat!] : [null, null];
}

function extractBranch(name: string): string | null {
  const match = name.match(/[（(]([^）)]+店)[）)]/);
  return match?.[1] ?? null;
}

function stripBranch(name: string) {
  return name.replace(/[（(][^）)]+店[）)]/, '').trim();
}

function cleanAdminName(value?: string) {
  if (!value) return null;
  return value.replace(/市$/, '').replace(/区$/, ' District');
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}
