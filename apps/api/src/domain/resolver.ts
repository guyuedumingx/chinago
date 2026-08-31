import type {
  AmapPoi,
  Candidate,
  ExtractedClues,
  Place,
  PlaceResult,
  ScoredCandidate,
  VerificationStatus
} from '../types';

export const RESOLUTION_POLICY = {
  verifiedMinimum: 0.9,
  likelyMinimum: 0.72,
  ambiguityMinimum: 0.55,
  verifiedMargin: 0.12,
  ambiguityMargin: 0.12,
  maxCandidates: 5
} as const;

export function generateSearchQueries(clues: ExtractedClues): string[] {
  const primaryName = clues.namesZh[0] || clues.namesLatin[0] || clues.query;
  const values = [
    [primaryName, clues.cityHints[0]].filter(Boolean).join(' '),
    [primaryName, clues.branchHints[0]].filter(Boolean).join(' '),
    [clues.namesLatin[0], clues.cityHints[0]].filter(Boolean).join(' '),
    [clues.landmarks[0], clues.categoryHints[0], clues.cityHints[0]].filter(Boolean).join(' '),
    clues.query
  ];
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].slice(0, 4);
}

export function scoreCandidates(clues: ExtractedClues, pois: AmapPoi[]): ScoredCandidate[] {
  const normalized = pois.map((poi) => normalizeAmapPoi(poi, clues));
  const chainCounts = new Map<string, number>();
  for (const item of normalized) {
    const key = `${normalize(item.place.nameZh)}|${normalize(item.place.city)}`;
    chainCounts.set(key, (chainCounts.get(key) ?? 0) + 1);
  }

  return normalized
    .map(({ place, branchName, aliases }) => {
      let score = 0;
      const matchReasons: string[] = [];
      const contradictions: string[] = [];
      const matchedFeatures: string[] = [];
      const poiName = normalize(place.nameZh);
      const fullName = normalize(`${place.nameZh}${branchName ?? ''}`);
      const address = normalize(place.addressZh ?? '');

      if (bestTextMatch(clues.namesZh, poiName, fullName)) {
        score += 0.35;
        matchReasons.push('Chinese place name matched');
        matchedFeatures.push('name');
      } else if (bestTextMatch(clues.namesLatin, ...aliases.map(normalize))) {
        score += 0.25;
        matchReasons.push('Place alias matched');
        matchedFeatures.push('alias');
      }

      if (bestTextMatch(clues.branchHints, normalize(branchName ?? ''), fullName)) {
        score += 0.25;
        matchReasons.push('Branch clue matched');
        matchedFeatures.push('branch');
      } else if (clues.branchHints.length && branchName) {
        score -= 0.35;
        contradictions.push(`Branch conflicts with ${branchName}`);
      }

      const providerCity = normalize(`${place.city}${place.district ?? ''}`);
      if (bestTextMatch(clues.cityHints, providerCity)) {
        score += 0.15;
        matchReasons.push('City matched');
        matchedFeatures.push('city');
      } else if (clues.cityHints.length && place.city && !isUnknownAdmin(place.city)) {
        score -= 0.3;
        contradictions.push(`City conflicts with ${place.city}`);
      }

      if (bestTextMatch(clues.districtHints, providerCity, address)) {
        score += 0.08;
        matchReasons.push('District matched');
        matchedFeatures.push('district');
      } else if (clues.districtHints.length && place.district) {
        score -= 0.12;
        contradictions.push(`District conflicts with ${place.district}`);
      }

      if (bestTextMatch([...clues.landmarks, ...clues.addressFragments], address, fullName)) {
        score += 0.12;
        matchReasons.push('Landmark or address clue matched');
        matchedFeatures.push('landmark');
      }

      if (bestTextMatch(clues.categoryHints, normalize(place.category ?? ''))) {
        score += 0.05;
        matchReasons.push('Category matched');
        matchedFeatures.push('category');
      }

      if (clues.visiblePhone && place.phone && digits(clues.visiblePhone) === digits(place.phone)) {
        score += 0.05;
        matchReasons.push('Phone number matched');
        matchedFeatures.push('phone');
      }

      const chainKey = `${normalize(place.nameZh)}|${normalize(place.city)}`;
      if (!clues.branchHints.length && branchName && (chainCounts.get(chainKey) ?? 0) > 1) {
        contradictions.push('Multiple branches match but no branch clue was provided');
      }

      const confidence = clamp(score);
      return {
        place,
        confidence,
        score: confidence,
        matchReasons,
        contradictions,
        matchedFeatures,
        branchName
      };
    })
    .sort((a, b) => b.score - a.score || a.place.id.localeCompare(b.place.id));
}

export function decideVerification(scored: ScoredCandidate[]): VerificationStatus {
  const top = scored[0];
  if (!top) return 'unverified';
  const second = scored[1];
  const margin = top.score - (second?.score ?? 0);
  const hasMajorContradiction = top.contradictions.some((item) => /Branch|City/.test(item));
  const plausible = scored.filter((item) => item.score >= RESOLUTION_POLICY.ambiguityMinimum);
  const branchAmbiguous = plausible.some((item) =>
    item.contradictions.includes('Multiple branches match but no branch clue was provided')
  );

  if (plausible.length > 1 && (margin < RESOLUTION_POLICY.ambiguityMargin || branchAmbiguous)) {
    return 'ambiguous';
  }
  if (hasMajorContradiction) return plausible.length > 1 ? 'ambiguous' : 'unverified';
  if (
    top.score >= RESOLUTION_POLICY.verifiedMinimum &&
    margin >= RESOLUTION_POLICY.verifiedMargin &&
    top.matchedFeatures.length >= 3
  ) return 'verified';
  if (top.score >= RESOLUTION_POLICY.likelyMinimum) return 'likely';
  return 'unverified';
}

export function buildPlaceResult(
  resolutionId: string,
  clues: ExtractedClues,
  pois: AmapPoi[],
  providerAvailable: boolean
): PlaceResult {
  const createdAt = new Date().toISOString();
  const scored = scoreCandidates(clues, pois);
  const verificationStatus = decideVerification(scored);
  const top = scored[0];
  const candidates: Candidate[] = scored.slice(0, RESOLUTION_POLICY.maxCandidates).map(toCandidate);
  const selected = verificationStatus === 'verified' || verificationStatus === 'likely' ? top?.place ?? null : null;
  const displayName = selected?.nameZh || clues.namesZh[0] || clues.namesLatin[0] || clues.query;
  const address = selected?.addressZh;
  const warnings = new Set<string>();

  if (!providerAvailable) warnings.add('Structured place provider was unavailable; exact branch was not verified.');
  if (verificationStatus === 'ambiguous') warnings.add('Several branches remain plausible; choose one before using the address.');
  if (verificationStatus === 'unverified') warnings.add('No structured candidate had enough supporting evidence.');
  for (const contradiction of top?.contradictions ?? []) warnings.add(contradiction);

  return {
    resolutionId,
    verificationStatus,
    confidence: top?.confidence ?? 0,
    place: selected,
    candidates,
    actions: {
      taxiText: selected && address
        ? `请带我去：${selected.nameZh}${selected.branchZh ? `（${selected.branchZh}）` : ''}\n地址：${address}`
        : displayName
          ? `请帮我确认这个地点：${displayName}`
          : '',
      amapSearchText: [displayName, address, selected?.city].filter(Boolean).join(' '),
      amapPoiId: selected?.providerPlaceId ?? null
    },
    evidence: {
      structuredProviderVerified: Boolean(selected && providerAvailable),
      matchReasons: top?.matchReasons ?? [],
      warnings: [...warnings],
      lastCheckedAt: providerAvailable ? createdAt : null
    },
    createdAt
  };
}

function normalizeAmapPoi(
  poi: AmapPoi,
  clues: ExtractedClues
): { place: Place; branchName: string | null; aliases: string[] } {
  const branchName = extractBranch(poi.name);
  const [longitude, latitude] = parseLocation(poi.location);
  const address = Array.isArray(poi.address) ? poi.address.join('') : poi.address ?? '';
  const city = poi.cityname || poi.pname || clues.cityHints[0] || 'China';
  const rawAliases = poi.alias ?? poi.business?.alias;
  const aliases = Array.isArray(rawAliases) ? rawAliases : rawAliases ? [rawAliases] : [];
  const latinAlias = aliases.find((alias) => /[A-Za-z]/.test(alias)) ?? null;
  return {
    branchName,
    aliases,
    place: {
      id: `amap:${poi.id}`,
      provider: 'amap',
      providerPlaceId: poi.id,
      nameZh: stripBranch(poi.name),
      nameEn: latinAlias || clues.namesLatin[0] || null,
      pinyin: latinAlias,
      branchZh: branchName,
      branchEn: null,
      addressZh: [poi.pname, poi.cityname, poi.adname, address].filter(Boolean).join(''),
      addressEn: null,
      city,
      district: poi.adname || null,
      category: poi.type || clues.categoryHints[0] || null,
      phone: Array.isArray(poi.tel) ? poi.tel[0] ?? null : poi.tel || null,
      latitude,
      longitude
    }
  };
}

function toCandidate(candidate: ScoredCandidate): Candidate {
  return {
    place: candidate.place,
    confidence: candidate.confidence,
    matchReasons: candidate.matchReasons,
    contradictions: candidate.contradictions
  };
}

function bestTextMatch(clues: string[], ...targets: string[]): boolean {
  return clues.some((clue) => {
    const normalizedClue = normalize(clue);
    return normalizedClue.length >= 2 && targets.some((target) =>
      target.includes(normalizedClue) || normalizedClue.includes(target)
    );
  });
}

function normalize(value: string): string {
  return value.normalize('NFKC').replace(/[\s（）()·\-—_.,，。]/g, '').toLowerCase();
}

function digits(value: string): string {
  return value.replace(/\D/g, '');
}

function parseLocation(value?: string): [number | null, number | null] {
  if (!value) return [null, null];
  const [lon, lat] = value.split(',').map(Number);
  return Number.isFinite(lon) && Number.isFinite(lat) ? [lon!, lat!] : [null, null];
}

function extractBranch(name: string): string | null {
  const match = name.match(/[（(]([^）)]+(?:店|馆|分店))[）)]/);
  return match?.[1] ?? null;
}

function stripBranch(name: string): string {
  return name.replace(/[（(][^）)]+(?:店|馆|分店)[）)]/, '').trim();
}

function isUnknownAdmin(value: string): boolean {
  return /^(china|中国)$/i.test(value.trim());
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, Number(value.toFixed(4))));
}
