import { Hono } from 'hono';
import type { Env } from '../env';
import { extractPlaceClues, rankAmapCandidates, buildPlaceResult } from '../lib/ai';
import { searchAmap } from '../lib/amap';
import { getAuthenticatedUserId } from '../lib/auth';
import { recordEvent } from '../lib/events';
import { fetchPagePreview } from '../lib/page-preview';
import { persistPlace, persistResolution } from '../lib/persist';

export const resolveRoute = new Hono<{ Bindings: Env }>();

resolveRoute.post('/', async (c) => {
  const resolutionId = crypto.randomUUID();
  const form = await c.req.formData();
  const kind = form.get('kind');
  const anonymousId = typeof form.get('anonymousId') === 'string' ? String(form.get('anonymousId')) : null;
  const userId = await getAuthenticatedUserId(c.req.raw, c.env).catch(() => null);

  if (kind !== 'text' && kind !== 'link' && kind !== 'image') {
    return c.json({ error: 'kind must be text, link, or image' }, 400);
  }

  let inputText = '';
  let imageDataUrl: string | undefined;
  let sourceObjectKey: string | null = null;

  try {
    if (kind === 'image') {
      const file = form.get('image');
      if (!(file instanceof File)) return c.json({ error: 'image file is required' }, 400);
      if (!file.type.startsWith('image/')) return c.json({ error: 'only image uploads are supported' }, 415);
      if (file.size > 8 * 1024 * 1024) return c.json({ error: 'image must be <= 8 MB' }, 413);

      const bytes = await file.arrayBuffer();
      if (c.env.STORE_SOURCE_IMAGES === 'true') {
        sourceObjectKey = `resolution-source/${new Date().toISOString().slice(0, 10)}/${resolutionId}`;
        await c.env.MEDIA.put(sourceObjectKey, bytes, {
          httpMetadata: { contentType: file.type },
          customMetadata: { resolutionId }
        });
      }
      imageDataUrl = `data:${file.type};base64,${arrayBufferToBase64(bytes)}`;
      inputText = typeof form.get('note') === 'string' ? String(form.get('note')) : '';
    } else {
      const value = form.get('value');
      if (typeof value !== 'string' || !value.trim()) return c.json({ error: 'value is required' }, 400);
      inputText = value.trim().slice(0, 4_000);
    }

    c.executionCtx.waitUntil(recordEvent(c.env, 'decode_started', { userId, anonymousId, properties: { kind } }));

    const pagePreview = kind === 'link' ? await fetchPagePreview(inputText) : null;
    const clues = await extractPlaceClues(c.env, {
      kind,
      text: inputText,
      imageDataUrl,
      pagePreview
    });

    let candidates = [];
    try {
      candidates = await searchAmap(c.env, clues);
    } catch (error) {
      console.warn('AMap verification unavailable', error);
    }

    const ranked = await rankAmapCandidates(c.env, clues, candidates);
    const place = buildPlaceResult(clues, candidates, ranked);

    await persistPlace(c.env, place);
    await persistResolution(c.env, {
      id: resolutionId,
      userId,
      inputKind: kind,
      inputText: kind === 'image' ? null : inputText,
      sourceObjectKey,
      extractedQuery: clues.query,
      place,
      status: 'succeeded'
    });
    c.executionCtx.waitUntil(recordEvent(c.env, 'decode_succeeded', {
      userId,
      anonymousId,
      properties: {
        kind,
        verification: place.verification,
        confidence: place.confidence,
        hasAmapKey: Boolean(c.env.AMAP_WEB_KEY)
      }
    }));

    return c.json(place);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.error('resolve failed', resolutionId, error);
    await persistResolution(c.env, {
      id: resolutionId,
      userId,
      inputKind: String(kind),
      inputText: kind === 'image' ? null : inputText,
      sourceObjectKey,
      status: 'failed',
      errorCode: message.slice(0, 160)
    }).catch(() => undefined);
    c.executionCtx.waitUntil(recordEvent(c.env, 'decode_failed', {
      userId,
      anonymousId,
      properties: { kind, message: message.slice(0, 160) }
    }));
    return c.json({ error: 'We could not resolve this place yet.', resolutionId }, 502);
  }
});

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
  }
  return btoa(binary);
}
