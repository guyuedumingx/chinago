import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveMock } from '../apps/mobile/src/lib/mock.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const place = await resolveMock({ kind: 'text', value: 'Taotaoju Beijing Road Guangzhou' });
assert.equal(place.verification, 'verified-poi');
assert.match(place.nameZh, /陶陶居/);
assert.ok(place.confidence >= 0.9);
assert.ok(place.taxiText.includes('请带我去'));

const generic = await resolveMock({ kind: 'text', value: 'some unknown place' });
assert.equal(generic.verification, 'ai-only');
assert.ok(generic.confidence < 0.5);

const migration = fs.readFileSync(path.join(root, 'apps/api/migrations/0001_init.sql'), 'utf8');
for (const table of ['places', 'resolutions', 'saved_places', 'usage_events', 'entitlements']) {
  assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`));
}

const appJson = JSON.parse(fs.readFileSync(path.join(root, 'apps/mobile/app.json'), 'utf8'));
assert.equal(appJson.expo.ios.bundleIdentifier, 'app.chinago.mobile');
assert.equal(appJson.expo.android.package, 'app.chinago.mobile');
assert.equal(appJson.expo.scheme, 'chinago');
assert.ok(appJson.expo.plugins.includes('@clerk/expo'));

console.log('ChinaGo smoke checks passed.');
console.log(`Demo resolution: ${place.nameEn} / ${place.nameZh} / ${(place.confidence * 100).toFixed(0)}%`);
