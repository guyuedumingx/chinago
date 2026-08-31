import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPlaceResult, decideVerification, scoreCandidates } from '../src/domain/resolver.ts';

const baseClues = {
  query: '陶陶居 北京路店 广州',
  namesZh: ['陶陶居'],
  namesLatin: ['Tao Tao Ju'],
  branchHints: ['北京路店'],
  cityHints: ['广州市'],
  districtHints: ['越秀区'],
  landmarks: ['北京路'],
  categoryHints: ['粤菜'],
  addressFragments: [],
  visiblePhone: null,
  sourceLanguage: 'mixed',
  extractionConfidence: 0.95
};

const beijingRoad = {
  id: 'beijing-road',
  name: '陶陶居酒家(北京路店)',
  address: '北京路168号北京路天河城8楼',
  location: '113.2708,23.1249',
  pname: '广东省',
  cityname: '广州市',
  adname: '越秀区',
  type: '餐饮服务;中餐厅;粤菜',
  tel: '020-12345678'
};

const diwang = {
  ...beijingRoad,
  id: 'diwang',
  name: '陶陶居酒家(地王广场店)',
  address: '较场西路26号地王广场3楼'
};

test('exact branch with independent matching features is verified', () => {
  const scored = scoreCandidates(baseClues, [diwang, beijingRoad]);
  assert.equal(scored[0].place.providerPlaceId, 'beijing-road');
  assert.ok(scored[0].score >= 0.9);
  assert.match(scored[1].contradictions.join(' '), /Branch conflicts/);
  assert.equal(decideVerification(scored), 'verified');
});

test('same-city chain branches without a branch clue are ambiguous', () => {
  const clues = { ...baseClues, branchHints: [], districtHints: [], landmarks: [] };
  const result = buildPlaceResult('resolution-ambiguous', clues, [beijingRoad, diwang], true);
  assert.equal(result.verificationStatus, 'ambiguous');
  assert.equal(result.place, null);
  assert.equal(result.candidates.length, 2);
  assert.ok(result.candidates.every((candidate) => candidate.contradictions.some((item) => item.includes('Multiple branches'))));
});

test('one weak structured candidate is not automatically verified', () => {
  const clues = {
    ...baseClues,
    branchHints: [], cityHints: [], districtHints: [], landmarks: [], categoryHints: []
  };
  const result = buildPlaceResult('resolution-weak', clues, [beijingRoad], true);
  assert.equal(result.verificationStatus, 'unverified');
  assert.equal(result.place, null);
  assert.equal(result.confidence, 0.35);
});

test('a clear but incomplete structured match is likely, not verified', () => {
  const clues = { ...baseClues, districtHints: [], landmarks: [], categoryHints: [] };
  const result = buildPlaceResult('resolution-likely', clues, [beijingRoad], true);
  assert.equal(result.verificationStatus, 'likely');
  assert.equal(result.confidence, 0.75);
  assert.equal(result.place?.providerPlaceId, 'beijing-road');
});

test('provider alias can deterministically match a Latin or pinyin clue', () => {
  const clues = {
    ...baseClues,
    namesZh: [], branchHints: [], districtHints: [], landmarks: [], categoryHints: []
  };
  const scored = scoreCandidates(clues, [{ ...beijingRoad, alias: 'Tao Tao Ju' }]);
  assert.ok(scored[0].matchedFeatures.includes('alias'));
  assert.equal(scored[0].place.pinyin, 'Tao Tao Ju');
});

test('city contradiction prevents a high-confidence selection', () => {
  const shanghaiPoi = { ...beijingRoad, cityname: '上海市', pname: '上海市', adname: '黄浦区' };
  const result = buildPlaceResult('resolution-city-conflict', baseClues, [shanghaiPoi], true);
  assert.equal(result.verificationStatus, 'unverified');
  assert.equal(result.place, null);
  assert.ok(result.evidence.warnings.some((warning) => warning.includes('City conflicts')));
});

test('provider outage returns useful unverified evidence without an address', () => {
  const result = buildPlaceResult('resolution-outage', baseClues, [], false);
  assert.equal(result.verificationStatus, 'unverified');
  assert.equal(result.place, null);
  assert.equal(result.evidence.structuredProviderVerified, false);
  assert.ok(result.actions.amapSearchText.includes('陶陶居'));
  assert.ok(result.evidence.warnings.some((warning) => warning.includes('provider was unavailable')));
});
