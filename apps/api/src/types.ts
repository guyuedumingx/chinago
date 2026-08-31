export type VerificationStatus = 'verified' | 'likely' | 'ambiguous' | 'unverified';

export type ApiErrorCode =
  | 'INVALID_INPUT'
  | 'TOO_LARGE'
  | 'RATE_LIMITED'
  | 'PROVIDER_UNAVAILABLE'
  | 'RESOLUTION_FAILED'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR';

export type ExtractedClues = {
  query: string;
  namesZh: string[];
  namesLatin: string[];
  branchHints: string[];
  cityHints: string[];
  districtHints: string[];
  landmarks: string[];
  categoryHints: string[];
  addressFragments: string[];
  visiblePhone: string | null;
  sourceLanguage: string;
  extractionConfidence: number;
};

export type AmapPoi = {
  id: string;
  name: string;
  address?: string | string[];
  location?: string;
  pname?: string;
  cityname?: string;
  adname?: string;
  type?: string;
  tel?: string | string[];
  alias?: string | string[];
  business?: { alias?: string | string[] };
};

export type Place = {
  id: string;
  provider: string | null;
  providerPlaceId: string | null;
  nameZh: string;
  nameEn: string | null;
  pinyin: string | null;
  branchZh: string | null;
  branchEn: string | null;
  addressZh: string | null;
  addressEn: string | null;
  city: string;
  district: string | null;
  category: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type Candidate = {
  place: Place;
  confidence: number;
  matchReasons: string[];
  contradictions: string[];
};

export type Evidence = {
  structuredProviderVerified: boolean;
  matchReasons: string[];
  warnings: string[];
  lastCheckedAt: string | null;
};

export type PlaceResult = {
  resolutionId: string;
  verificationStatus: VerificationStatus;
  confidence: number;
  place: Place | null;
  candidates: Candidate[];
  actions: {
    taxiText: string;
    amapSearchText: string;
    amapPoiId: string | null;
  };
  evidence: Evidence;
  createdAt: string;
};

export type ScoredCandidate = Candidate & {
  score: number;
  matchedFeatures: string[];
  branchName: string | null;
};
