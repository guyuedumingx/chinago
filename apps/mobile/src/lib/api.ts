import { config } from '@/lib/config';
import { resolveMock } from '@/lib/mock';
import type { PlaceResult, ResolveInput } from '@/types';

export async function resolvePlace(input: ResolveInput): Promise<PlaceResult> {
  if (!config.apiUrl) return resolveMock(input);

  const form = new FormData();
  form.append('kind', input.kind);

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
    const body = await response.text();
    throw new Error(body || `Resolve failed with ${response.status}`);
  }

  return (await response.json()) as PlaceResult;
}
