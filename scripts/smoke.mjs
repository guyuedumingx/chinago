import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveMock } from '../apps/mobile/src/lib/mock.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const result = await resolveMock({ kind: 'text', value: 'Taotaoju Beijing Road Guangzhou' });
assert.equal(result.verificationStatus, 'verified');
assert.match(result.place?.nameZh ?? '', /陶陶居/);
assert.ok(result.confidence >= 0.9);
assert.ok(result.actions.taxiText.includes('请带我去'));
assert.ok(result.resolutionId !== result.place?.id);

const generic = await resolveMock({ kind: 'text', value: 'some unknown place' });
assert.equal(generic.verificationStatus, 'unverified');
assert.equal(generic.place, null);

const ambiguous = await resolveMock({ kind: 'text', value: '陶陶居 广州' });
assert.equal(ambiguous.verificationStatus, 'ambiguous');
assert.equal(ambiguous.candidates.length, 2);

const likely = await resolveMock({ kind: 'text', value: 'likely demo' });
assert.equal(likely.verificationStatus, 'likely');

const imageWithoutApi = await resolveMock({ kind: 'image', uri: 'file:///demo.jpg', mimeType: 'image/jpeg' });
assert.equal(imageWithoutApi.verificationStatus, 'unverified');
assert.equal(imageWithoutApi.place, null);

const migration = fs.readFileSync(path.join(root, 'apps/api/migrations/0001_init.sql'), 'utf8');
for (const table of ['places', 'resolutions', 'saved_places', 'usage_events', 'entitlements']) {
  assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`));
}
const migrationV2 = fs.readFileSync(path.join(root, 'apps/api/migrations/0002_resolution_contract_v2.sql'), 'utf8');
for (const table of ['places_v2', 'resolutions_v2', 'resolution_candidates', 'resolution_feedback']) {
  assert.match(migrationV2, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`));
}
for (const status of ['verified', 'likely', 'ambiguous', 'unverified']) {
  assert.match(migrationV2, new RegExp(`'${status}'`));
}

const appJson = JSON.parse(fs.readFileSync(path.join(root, 'apps/mobile/app.json'), 'utf8'));
assert.equal(appJson.expo.ios.bundleIdentifier, 'app.chinago.mobile');
assert.equal(appJson.expo.android.package, 'app.chinago.mobile');
assert.equal(appJson.expo.scheme, 'chinago');
assert.ok(appJson.expo.plugins.includes('@clerk/expo'));

console.log('ChinaGo smoke checks passed.');
console.log(`Demo resolution: ${result.place?.nameEn} / ${result.place?.nameZh} / ${(result.confidence * 100).toFixed(0)}%`);
