import type { Candidate, Place, PlaceResult, ResolveInput } from '@/types';

const beijingRoad: Place = {
  id: 'amap:demo-taotaoju-beijing-road',
  provider: 'amap',
  providerPlaceId: 'demo-taotaoju-beijing-road',
  nameEn: 'Tao Tao Ju Restaurant',
  nameZh: '陶陶居酒家',
  pinyin: 'Táo Táo Jū Jiǔ Jiā',
  branchZh: '北京路店',
  branchEn: 'Beijing Road',
  city: '广州市',
  district: '越秀区',
  addressZh: '广州市越秀区北京路168号北京路天河城8楼',
  addressEn: '8F, Beijing Road Teemall, 168 Beijing Road, Yuexiu, Guangzhou',
  category: '粤菜',
  phone: null,
  latitude: 23.1249,
  longitude: 113.2708
};

const diwang: Place = {
  ...beijingRoad,
  id: 'amap:demo-taotaoju-diwang',
  providerPlaceId: 'demo-taotaoju-diwang',
  branchZh: '地王广场店',
  branchEn: 'Diwang Plaza',
  addressZh: '广州市越秀区较场西路26号地王广场3楼',
  addressEn: '3F, Diwang Plaza, Yuexiu, Guangzhou'
};

function candidate(place: Place, confidence: number, branchMatched = false): Candidate {
  return {
    place,
    confidence,
    matchReasons: ['Chinese place name matched', 'City matched', ...(branchMatched ? ['Branch clue matched'] : [])],
    contradictions: branchMatched ? [] : ['Multiple branches match but no branch clue was provided']
  };
}

function resultFor(place: Place, resolutionId: string): PlaceResult {
  return {
    resolutionId,
    verificationStatus: 'verified',
    confidence: 0.92,
    place,
    candidates: [candidate(place, 0.92, true)],
    actions: {
      taxiText: `请带我去：${place.nameZh}（${place.branchZh}）\n地址：${place.addressZh}`,
      amapSearchText: `${place.nameZh} ${place.branchZh} ${place.addressZh}`,
      amapPoiId: place.providerPlaceId
    },
    evidence: {
      structuredProviderVerified: true,
      matchReasons: ['Chinese place name matched', 'Branch clue matched', 'City matched', 'Landmark or address clue matched'],
      warnings: [],
      lastCheckedAt: new Date().toISOString()
    },
    createdAt: new Date().toISOString()
  };
}

export async function resolveMock(input: ResolveInput): Promise<PlaceResult> {
  await new Promise((resolve) => setTimeout(resolve, 350));
  const resolutionId = `demo-resolution-${Date.now()}`;
  if (input.kind === 'image') {
    return unverifiedResult(
      resolutionId,
      input.note?.trim() || '',
      'Demo mode cannot inspect screenshots. Connect the Cloudflare API to resolve this image.'
    );
  }

  const value = input.value.trim();
  const looksLikeTaotaoju = /tao\s?tao\s?ju|陶陶居/i.test(value);
  const hasBranch = /beijing road|北京路/i.test(value);
  if (/likely demo/i.test(value)) {
    const likely = resultFor(beijingRoad, resolutionId);
    return {
      ...likely,
      verificationStatus: 'likely',
      confidence: 0.75,
      evidence: {
        ...likely.evidence,
        matchReasons: ['Chinese place name matched', 'Branch clue matched', 'City matched'],
        warnings: ['Some supporting details could not be independently confirmed.']
      }
    };
  }
  if (looksLikeTaotaoju && hasBranch) return resultFor(beijingRoad, resolutionId);
  if (looksLikeTaotaoju) {
    return {
      ...resultFor(beijingRoad, resolutionId),
      verificationStatus: 'ambiguous',
      confidence: 0.5,
      place: null,
      candidates: [candidate(beijingRoad, 0.5), candidate(diwang, 0.5)],
      actions: { taxiText: '请帮我确认这个地点：陶陶居酒家', amapSearchText: '陶陶居酒家 广州', amapPoiId: null },
      evidence: {
        structuredProviderVerified: false,
        matchReasons: ['Chinese place name matched', 'City matched'],
        warnings: ['Several branches remain plausible; choose one before using the address.'],
        lastCheckedAt: new Date().toISOString()
      }
    };
  }

  return unverifiedResult(
    resolutionId,
    value,
    'Demo mode could not verify this place against structured provider data.'
  );
}

function unverifiedResult(resolutionId: string, clue: string, warning: string): PlaceResult {
  return {
    resolutionId,
    verificationStatus: 'unverified',
    confidence: 0,
    place: null,
    candidates: [],
    actions: {
      taxiText: clue ? `请帮我确认这个地点：${clue}` : '',
      amapSearchText: clue,
      amapPoiId: null
    },
    evidence: {
      structuredProviderVerified: false,
      matchReasons: [],
      warnings: [warning],
      lastCheckedAt: null
    },
    createdAt: new Date().toISOString()
  };
}
