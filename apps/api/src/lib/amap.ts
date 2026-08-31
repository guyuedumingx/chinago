import type { Env } from '../env';
import type { AmapPoi, ExtractedClues } from '../types';

export async function searchAmap(env: Env, clues: ExtractedClues): Promise<AmapPoi[]> {
  if (!env.AMAP_WEB_KEY || !clues.query.trim()) return [];

  const url = new URL('https://restapi.amap.com/v5/place/text');
  url.searchParams.set('key', env.AMAP_WEB_KEY);
  url.searchParams.set('keywords', clues.query.slice(0, 80));
  url.searchParams.set('page_size', '10');
  url.searchParams.set('page_num', '1');
  url.searchParams.set('show_fields', 'business');
  if (clues.cityZh) {
    url.searchParams.set('region', clues.cityZh);
    url.searchParams.set('city_limit', 'true');
  }

  const response = await fetch(url.toString(), {
    headers: { 'User-Agent': 'ChinaGo/0.1 place-resolution' }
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
