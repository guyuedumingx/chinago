import { Hono } from 'hono';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { Env } from '../env';
import type { ApiErrorCode, AmapPoi } from '../types';
import { buildPlaceResult } from '../domain/resolver';
import { extractPlaceClues } from '../lib/ai';
import { searchAmap } from '../lib/amap';
import { getAuthenticatedUserId } from '../lib/auth';
import { recordEvent } from '../lib/events';
import { persistFailedResolution, persistResolutionResult } from '../lib/persist';

const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const resolveRoute = new Hono<{ Bindings: Env }>();

resolveRoute.post('/', async (c) => {
  const startedAt = Date.now();
  const resolutionId = crypto.randomUUID();
  let inputKind = 'unknown';
  let requestId: string | null = null;
  let clientId: string | null = null;
  let userId: string | null = null;
  let sourceAssetId: string | null = null;

  try {
    const form = await c.req.formData();
    const kind = form.get('kind');
    requestId = stringField(form, 'requestId');
    clientId = stringField(form, 'clientId');
    const cityHint = optionalStringField(form, 'cityHint', 100);
    userId = await getAuthenticatedUserId(c.req.raw, c.env).catch(() => null);

    if (kind !== 'text' && kind !== 'link' && kind !== 'image') {
      return apiError(c, 400, 'INVALID_INPUT', 'kind must be text, link, or image', requestId);
    }
    inputKind = kind;
    if (!requestId || requestId.length > 128 || !clientId || clientId.length > 128) {
      return apiError(c, 400, 'INVALID_INPUT', 'requestId and clientId are required', requestId);
    }

    let inputText = '';
    let imageDataUrl: string | undefined;

    if (kind === 'image') {
      const file = form.get('image');
      if (!(file instanceof File)) return apiError(c, 400, 'INVALID_INPUT', 'image file is required', requestId);
      if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
        return apiError(c, 415, 'INVALID_INPUT', 'image must be JPEG, PNG, or WebP', requestId);
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return apiError(c, 413, 'TOO_LARGE', 'image must be 8 MB or smaller', requestId);
      }

      const bytes = await file.arrayBuffer();
      if (c.env.STORE_SOURCE_IMAGES === 'true') {
        sourceAssetId = `resolution-source/${new Date().toISOString().slice(0, 10)}/${resolutionId}`;
        await c.env.MEDIA.put(sourceAssetId, bytes, {
          httpMetadata: { contentType: file.type },
          customMetadata: { resolutionId }
        });
      }
      imageDataUrl = `data:${file.type};base64,${arrayBufferToBase64(bytes)}`;
      inputText = optionalStringField(form, 'note', 500) ?? '';
    } else {
      const value = optionalStringField(form, 'value', 4_000);
      if (!value?.trim()) return apiError(c, 400, 'INVALID_INPUT', 'value is required', requestId);
      inputText = value.trim();
      if (kind === 'link' && !isPublicHttpUrlSyntax(inputText)) {
        return apiError(c, 400, 'INVALID_INPUT', 'link must be a public http or https URL', requestId);
      }
    }

    c.executionCtx.waitUntil(recordEvent(c.env, 'decode_started', {
      userId, anonymousId: clientId, properties: { kind, requestId, resolutionId }
    }));

    const clues = await extractPlaceClues(c.env, { kind, text: inputText, imageDataUrl });
    if (cityHint && !clues.cityHints.includes(cityHint)) clues.cityHints.unshift(cityHint);

    let candidates: AmapPoi[] = [];
    let providerAvailable = false;
    try {
      const search = await searchAmap(c.env, clues);
      candidates = search.candidates;
      providerAvailable = search.providerAvailable;
    } catch (error) {
      console.warn(JSON.stringify({
        event: 'provider_unavailable', provider: 'amap', resolutionId,
        message: error instanceof Error ? error.message : 'unknown'
      }));
    }

    const result = buildPlaceResult(resolutionId, clues, candidates, providerAvailable);
    await persistResolutionResult(c.env, {
      result,
      clientId,
      userId,
      inputKind: kind,
      cityHint,
      sourceAssetId,
      clues,
      latencyMs: Date.now() - startedAt
    });

    const eventName = result.verificationStatus === 'ambiguous'
      ? 'decode_ambiguous'
      : result.verificationStatus === 'unverified'
        ? 'decode_unverified'
        : 'decode_succeeded';
    c.executionCtx.waitUntil(recordEvent(c.env, eventName, {
      userId,
      anonymousId: clientId,
      properties: {
        kind,
        requestId,
        resolutionId,
        verificationStatus: result.verificationStatus,
        confidence: result.confidence,
        providerAvailable,
        candidateCount: result.candidates.length,
        latencyMs: Date.now() - startedAt
      }
    }));

    console.log(JSON.stringify({
      event: 'resolution_completed', requestId, resolutionId, inputKind: kind,
      verificationStatus: result.verificationStatus, confidence: result.confidence,
      candidateCount: result.candidates.length, providerAvailable,
      latencyMs: Date.now() - startedAt
    }));
    return c.json(result);
  } catch (error) {
    const errorCode: ApiErrorCode = 'RESOLUTION_FAILED';
    console.error(JSON.stringify({
      event: 'resolution_failed', resolutionId, inputKind, errorCode,
      message: error instanceof Error ? error.message : 'unknown',
      latencyMs: Date.now() - startedAt
    }));
    await persistFailedResolution(c.env, {
      id: resolutionId,
      clientId,
      userId,
      inputKind,
      sourceAssetId,
      errorCode,
      latencyMs: Date.now() - startedAt
    }).catch(() => undefined);
    c.executionCtx.waitUntil(recordEvent(c.env, 'decode_failed', {
      userId, anonymousId: clientId, properties: { resolutionId, inputKind, errorCode }
    }));
    return apiError(c, 502, errorCode, 'We could not resolve this place yet.', requestId);
  }
});

function apiError(
  c: Context<{ Bindings: Env }>,
  status: ContentfulStatusCode,
  code: ApiErrorCode,
  error: string,
  requestId: string | null
) {
  return c.json({ error, code, requestId }, status);
}

function stringField(form: FormData, name: string): string | null {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : null;
}

function optionalStringField(form: FormData, name: string, maxLength: number): string | null {
  const value = stringField(form, name);
  return value ? value.slice(0, maxLength) : null;
}

function isPublicHttpUrlSyntax(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
  }
  return btoa(binary);
}
