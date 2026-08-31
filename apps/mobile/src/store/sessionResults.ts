import type { PlaceResult } from '@/types';

const cache = new Map<string, PlaceResult>();

export function rememberPlace(place: PlaceResult) {
  cache.set(place.id, place);
}

export function getRememberedPlace(id: string) {
  return cache.get(id);
}
