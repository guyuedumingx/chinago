import type { Env } from '../env';
import type { ExtractedClues, Place, PlaceResult } from '../types';

export async function persistResolutionResult(
  env: Env,
  data: {
    result: PlaceResult;
    clientId: string | null;
    userId: string | null;
    inputKind: string;
    cityHint: string | null;
    sourceAssetId: string | null;
    clues: ExtractedClues;
    latencyMs: number;
  }
): Promise<void> {
  const places = new Map<string, Place>();
  if (data.result.place) places.set(data.result.place.id, data.result.place);
  for (const candidate of data.result.candidates) places.set(candidate.place.id, candidate.place);
  if (places.size) await env.DB.batch([...places.values()].map((place) => upsertPlace(env, place)));

  const operationalStatus = data.result.verificationStatus === 'ambiguous'
    ? 'ambiguous'
    : data.result.verificationStatus === 'unverified'
      ? 'unverified'
      : 'succeeded';
  const selectedPlaceId = data.result.place?.id ?? null;
  const resolverVersion = 'deterministic-v2';

  await env.DB.prepare(
    `INSERT INTO resolutions_v2 (
      id, client_id, user_id, input_kind, input_text_redacted, source_asset_id,
      city_hint, extracted_clues_json, selected_place_id, status, verification_status,
      confidence, extractor_version, resolver_version, latency_ms, created_at, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    data.result.resolutionId,
    data.clientId,
    data.userId,
    data.inputKind,
    null,
    data.sourceAssetId,
    data.cityHint,
    JSON.stringify(data.clues),
    selectedPlaceId,
    operationalStatus,
    data.result.verificationStatus,
    data.result.confidence,
    'workers-ai-json-v2',
    resolverVersion,
    data.latencyMs,
    data.result.createdAt,
    new Date().toISOString()
  ).run();

  if (data.result.candidates.length) {
    await env.DB.batch(data.result.candidates.map((candidate, index) => env.DB.prepare(
      `INSERT INTO resolution_candidates (
        resolution_id, place_id, rank, score, match_reasons_json,
        contradictions_json, provider_snapshot_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      data.result.resolutionId,
      candidate.place.id,
      index + 1,
      candidate.confidence,
      JSON.stringify(candidate.matchReasons),
      JSON.stringify(candidate.contradictions),
      JSON.stringify(minimalPlaceSnapshot(candidate.place)),
      data.result.createdAt
    )));
  }
}

export async function persistFailedResolution(
  env: Env,
  data: {
    id: string;
    clientId: string | null;
    userId: string | null;
    inputKind: string;
    sourceAssetId: string | null;
    errorCode: string;
    latencyMs: number;
  }
): Promise<void> {
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO resolutions_v2 (
      id, client_id, user_id, input_kind, source_asset_id, status, error_code,
      resolver_version, latency_ms, created_at, completed_at
    ) VALUES (?, ?, ?, ?, ?, 'failed', ?, 'deterministic-v2', ?, ?, ?)`
  ).bind(
    data.id, data.clientId, data.userId, data.inputKind, data.sourceAssetId,
    data.errorCode, data.latencyMs, now, now
  ).run();
}

function upsertPlace(env: Env, place: Place): D1PreparedStatement {
  const now = new Date().toISOString();
  return env.DB.prepare(
    `INSERT INTO places_v2 (
      id, provider, provider_place_id, name_zh, name_en, pinyin, branch_zh, branch_en,
      address_zh, address_en, city, district, category, latitude, longitude, phone,
      provider_updated_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name_zh=excluded.name_zh, name_en=excluded.name_en, pinyin=excluded.pinyin,
      branch_zh=excluded.branch_zh, branch_en=excluded.branch_en,
      address_zh=excluded.address_zh, address_en=excluded.address_en,
      city=excluded.city, district=excluded.district, category=excluded.category,
      latitude=excluded.latitude, longitude=excluded.longitude, phone=excluded.phone,
      provider_updated_at=excluded.provider_updated_at, updated_at=excluded.updated_at`
  ).bind(
    place.id, place.provider, place.providerPlaceId, place.nameZh, place.nameEn,
    place.pinyin, place.branchZh, place.branchEn, place.addressZh, place.addressEn,
    place.city, place.district, place.category, place.latitude, place.longitude,
    place.phone, now, now, now
  );
}

function minimalPlaceSnapshot(place: Place): Record<string, unknown> {
  return {
    provider: place.provider,
    providerPlaceId: place.providerPlaceId,
    nameZh: place.nameZh,
    branchZh: place.branchZh,
    addressZh: place.addressZh,
    city: place.city,
    district: place.district,
    category: place.category
  };
}
