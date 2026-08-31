import type { PlaceResult, ResolveInput } from '@/types';

const demo: PlaceResult = {
  id: 'demo-taotaoju-beijing-road',
  nameEn: 'Tao Tao Ju Restaurant',
  nameZh: '陶陶居酒家',
  branch: '北京路店',
  city: 'Guangzhou',
  district: 'Yuexiu District',
  addressZh: '广州市越秀区北京路168号北京路天河城8楼',
  addressEn: '8F, Beijing Road Teemall, 168 Beijing Road, Yuexiu District, Guangzhou',
  category: 'Cantonese / Dim Sum',
  confidence: 0.96,
  verification: 'verified-poi',
  latitude: 23.1249,
  longitude: 113.2708,
  taxiText: '请带我去：陶陶居酒家（北京路店），广州市越秀区北京路168号北京路天河城8楼。',
  sourceSummary: 'Demo result showing the intended verified-place experience.',
  createdAt: new Date().toISOString()
};

export async function resolveMock(input: ResolveInput): Promise<PlaceResult> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  if (input.kind === 'image') {
    return {
      ...demo,
      id: `demo-image-${Date.now()}`,
      sourceSummary: 'Demo mode: screenshot analyzed locally with a mocked verified result.'
    };
  }

  const value = input.value.trim();
  const looksLikeTaotaoju = /tao\s?tao\s?ju|陶陶居|beijing road|北京路/i.test(value);
  if (looksLikeTaotaoju) return { ...demo, id: `demo-${Date.now()}` };

  return {
    id: `demo-generic-${Date.now()}`,
    nameEn: value || 'Example China place',
    nameZh: '示例地点',
    branch: null,
    city: 'China',
    district: null,
    addressZh: '请连接 Cloudflare API 以解析真实地点',
    addressEn: 'Connect the Cloudflare API to resolve real places.',
    category: 'Demo',
    confidence: 0.42,
    verification: 'ai-only',
    latitude: null,
    longitude: null,
    amapPoiId: null,
    taxiText: '请连接 ChinaGo 后端后再使用此信息打车。',
    sourceSummary: 'This is a safe demo fallback, not a verified real-world location.',
    createdAt: new Date().toISOString()
  };
}
