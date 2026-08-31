import type { Env } from '../env';
import type { PlaceResult } from '../types';

export async function persistPlace(env: Env, place: PlaceResult) {
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO places (
      id, amap_poi_id, name_en, name_zh, branch, city, district, address_zh,
      address_en, category, latitude, longitude, verification, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name_en=excluded.name_en,
      name_zh=excluded.name_zh,
      branch=excluded.branch,
      city=excluded.city,
      district=excluded.district,
      address_zh=excluded.address_zh,
      address_en=excluded.address_en,
      category=excluded.category,
      latitude=excluded.latitude,
      longitude=excluded.longitude,
      verification=excluded.verification,
      updated_at=excluded.updated_at`
  )
    .bind(
      place.id,
      place.amapPoiId ?? null,
      place.nameEn,
      place.nameZh,
      place.branch ?? null,
      place.city,
      place.district ?? null,
      place.addressZh,
      place.addressEn ?? null,
      place.category ?? null,
      place.latitude ?? null,
      place.longitude ?? null,
      place.verification,
      now,
      now
    )
    .run();
}

export async function persistResolution(
  env: Env,
  data: {
    id: string;
    userId?: string | null;
    inputKind: string;
    inputText?: string | null;
    sourceObjectKey?: string | null;
    extractedQuery?: string | null;
    place?: PlaceResult | null;
    status: 'succeeded' | 'failed';
    errorCode?: string | null;
  }
) {
  await env.DB.prepare(
    `INSERT INTO resolutions (
      id, user_id, input_kind, input_text, source_object_key, extracted_query,
      place_id, confidence, verification, status, error_code, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      data.id,
      data.userId ?? null,
      data.inputKind,
      data.inputText ?? null,
      data.sourceObjectKey ?? null,
      data.extractedQuery ?? null,
      data.place?.id ?? null,
      data.place?.confidence ?? null,
      data.place?.verification ?? null,
      data.status,
      data.errorCode ?? null,
      new Date().toISOString()
    )
    .run();
}
