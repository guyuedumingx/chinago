import type { Env } from '../env';
import type { AmapPoi, ExtractedClues } from '../types';
import { generateSearchQueries } from '../domain/resolver';

export type PoiSearchResult = { candidates: AmapPoi[]; providerAvailable: boolean };

export async function searchAmap(env: Env, clues: ExtractedClues): Promise<PoiSearchResult> {
  const queries = generateSearchQueries(clues);
  if (!env.AMAP_WEB_KEY || !queries.length) return { candidates: [], providerAvailable: false };

  const settled = await Promise.allSettled(queries.map((query) => searchQuery(env.AMAP_WEB_KEY!, query, clues.cityHints[0])));
  const successful = settled.filter((item): item is PromiseFulfilledResult<AmapPoi[]> => item.status === 'fulfilled');
  if (!successful.length) {
    const reason = settled.find((item): item is PromiseRejectedResult => item.status === 'rejected')?.reason;
    throw reason instanceof Error ? reason : new Error('AMap search unavailable');
  }

  const byId = new Map<string, AmapPoi>();
  for (const result of successful) {
    for (const poi of result.value) if (!byId.has(poi.id)) byId.set(poi.id, poi);
  }
  return { candidates: [...byId.values()].slice(0, 20), providerAvailable: true };
}

async function searchQuery(key: string, query: string, cityHint?: string): Promise<AmapPoi[]> {
  const url = new URL('https://restapi.amap.com/v5/place/text');
  url.searchParams.set('key', key);
  url.searchParams.set('keywords', query.slice(0, 80));
  url.searchParams.set('page_size', '10');
  url.searchParams.set('page_num', '1');
  url.searchParams.set('show_fields', 'business');
  if (cityHint) {
    url.searchParams.set('region', cityHint);
    url.searchParams.set('city_limit', 'true');
  }

  const response = await fetch(url.toString(), {
    headers: { 'User-Agent': 'ChinaGo/0.1 place-resolution' },
    signal: AbortSignal.timeout(5_000)
  });
  if (!response.ok) throw new Error(`AMap search failed: ${response.status}`);

  const data = (await response.json()) as {
    status?: string;
    info?: string;
    pois?: AmapPoi[];
  };

  if (data.status !== '1') throw new Error(`AMap search error: ${data.info || 'unknown'}`);
  return data.pois ?? [];
}
