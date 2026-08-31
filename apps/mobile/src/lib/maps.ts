import { Linking, Platform } from 'react-native';
import type { PlaceResult } from '@/types';

export async function openAmap(place: PlaceResult) {
  const keyword = encodeURIComponent(`${place.nameZh} ${place.addressZh}`);
  const center =
    place.longitude != null && place.latitude != null
      ? `&center=${place.longitude},${place.latitude}`
      : '';
  const url = `https://uri.amap.com/search?keyword=${keyword}${center}&view=map&src=chinago&callnative=1`;
  await Linking.openURL(url);
}

export async function openAppleMaps(place: PlaceResult) {
  const query = encodeURIComponent(`${place.nameZh} ${place.addressZh}`);
  await Linking.openURL(`https://maps.apple.com/?q=${query}`);
}

export const canShowAppleMaps = Platform.OS === 'ios';
