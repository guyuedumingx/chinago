import type { PlaceResult, ResolvedPlaceResult } from '@/types';

const resolutions = new Map<string, PlaceResult>();
const places = new Map<string, ResolvedPlaceResult>();

export function rememberResolution(result: PlaceResult) {
  resolutions.set(result.resolutionId, result);
  if (result.place) places.set(result.place.id, result as ResolvedPlaceResult);
}

export function getRememberedPlace(id: string) {
  return places.get(id);
}

export function getRememberedResolution(id: string) {
  return resolutions.get(id);
}
