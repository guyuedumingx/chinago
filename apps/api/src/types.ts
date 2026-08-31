export type VerificationLevel = 'verified-poi' | 'candidate' | 'ai-only';

export type ExtractedClues = {
  query: string;
  nameZh: string | null;
  nameEn: string | null;
  branchHint: string | null;
  cityZh: string | null;
  cityEn: string | null;
  districtHint: string | null;
  category: string | null;
  context: string | null;
};

export type AmapPoi = {
  id: string;
  name: string;
  address: string;
  location: string;
  pname?: string;
  cityname?: string;
  adname?: string;
  type?: string;
};

export type PlaceResult = {
  id: string;
  nameEn: string;
  nameZh: string;
  branch?: string | null;
  city: string;
  district?: string | null;
  addressZh: string;
  addressEn?: string | null;
  category?: string | null;
  confidence: number;
  verification: VerificationLevel;
  latitude?: number | null;
  longitude?: number | null;
  amapPoiId?: string | null;
  taxiText: string;
  sourceSummary?: string | null;
  createdAt: string;
};
