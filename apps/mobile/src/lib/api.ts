import { config } from '@/lib/config';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { resolveMock } from '@/lib/mock';
import type { PlaceResult, ResolveInput } from '@/types';

const CLIENT_ID_KEY = 'chinago:client-id:v1';
let cachedClientId: string | null = null;

type ApiErrorBody = { error?: unknown; code?: unknown; requestId?: unknown };

export class ChinaGoApiError extends Error {
  constructor(message: string, readonly code: string, readonly requestId: string | null) {
    super(message);
  }
}

export async function resolvePlace(input: ResolveInput): Promise<PlaceResult> {
  if (!config.apiUrl) return resolveMock(input);

  const clientId = await getClientId();
  const form = new FormData();
  form.append('kind', input.kind);
  form.append('requestId', Crypto.randomUUID());
  form.append('clientId', clientId);

  if (input.kind === 'image') {
    form.append('note', input.note ?? '');
    form.append(
      'image',
      {
        uri: input.uri,
        name: input.fileName ?? 'source.jpg',
        type: input.mimeType ?? 'image/jpeg'
      } as never
    );
  } else {
    form.append('value', input.value);
  }

  const response = await fetch(`${config.apiUrl}/v1/resolve`, {
    method: 'POST',
    body: form
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as ApiErrorBody | null;
    const code = typeof body?.code === 'string' ? body.code : 'RESOLUTION_FAILED';
    const requestId = typeof body?.requestId === 'string' ? body.requestId : null;
    const fallback = response.status === 429
      ? 'Too many requests. Please wait a moment and try again.'
      : response.status === 413
        ? 'This image is too large. Choose one under 8 MB.'
        : 'We could not resolve this place yet.';
    throw new ChinaGoApiError(typeof body?.error === 'string' ? body.error : fallback, code, requestId);
  }

  return (await response.json()) as PlaceResult;
}

export async function submitFeedback(resolutionId: string, type: 'wrong_place' | 'wrong_branch' | 'none_match') {
  if (!config.apiUrl) return;
  const clientId = await getClientId();
  const response = await fetch(`${config.apiUrl}/v1/resolutions/${encodeURIComponent(resolutionId)}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, clientId })
  });
  if (!response.ok) throw new Error('Feedback could not be sent. Please try again.');
}

async function getClientId(): Promise<string> {
  if (cachedClientId) return cachedClientId;
  const stored = await SecureStore.getItemAsync(CLIENT_ID_KEY);
  if (stored) {
    cachedClientId = stored;
    return stored;
  }
  const created = Crypto.randomUUID();
  await SecureStore.setItemAsync(CLIENT_ID_KEY, created);
  cachedClientId = created;
  return created;
}
