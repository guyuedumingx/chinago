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

export type VerificationLevel = 'verified-poi' | 'candidate' | 'ai-only';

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
