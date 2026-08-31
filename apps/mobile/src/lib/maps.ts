import { Linking, Platform } from 'react-native';
import type { ResolvedPlaceResult } from '@/types';

export async function openAmap(result: ResolvedPlaceResult) {
  const { place } = result;
  const keyword = encodeURIComponent(result.actions.amapSearchText);
  const center =
    place.longitude != null && place.latitude != null
      ? `&center=${place.longitude},${place.latitude}`
      : '';
  const url = `https://uri.amap.com/search?keyword=${keyword}${center}&view=map&src=chinago&callnative=1`;
  await Linking.openURL(url);
}

export async function openAppleMaps(result: ResolvedPlaceResult) {
  const { place } = result;
  const query = encodeURIComponent(`${place.nameZh} ${place.addressZh}`);
  await Linking.openURL(`https://maps.apple.com/?q=${query}`);
}

export const canShowAppleMaps = Platform.OS === 'ios';
