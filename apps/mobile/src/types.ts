export type ResolveInput =
  | { kind: 'text'; value: string }
  | { kind: 'link'; value: string }
  | {
      kind: 'image';
      uri: string;
      mimeType?: string | null;
      fileName?: string | null;
      note?: string;
    };

export type VerificationStatus = 'verified' | 'likely' | 'ambiguous' | 'unverified';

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
  evidence: {
    structuredProviderVerified: boolean;
    matchReasons: string[];
    warnings: string[];
    lastCheckedAt: string | null;
  };
  createdAt: string;
};

export type ResolvedPlaceResult = PlaceResult & { place: Place };
