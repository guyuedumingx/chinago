# Setup checklist

## 1. Mobile

```bash
cd apps/mobile
npm install
cp .env.example .env
npx expo start
```

The core UI runs in demo mode while `EXPO_PUBLIC_API_URL` is blank.

## 2. Clerk

1. Create a Clerk app.
2. Enable the Native API in Clerk.
3. Add iOS bundle id `app.chinago.mobile` and Android package `app.chinago.mobile` in Clerk Native Applications.
4. Put the Clerk publishable key in `apps/mobile/.env`.
5. Put backend keys in `apps/api/.dev.vars` / Cloudflare secrets.

The Profile tab uses Clerk Hosted Auth so the core travel flow is not blocked by a sign-up wall.

## 3. Cloudflare

```bash
cd apps/api
npm install
npx wrangler d1 create chinago
npx wrangler r2 bucket create chinago-media
```

Copy the D1 id into `wrangler.jsonc`, then:

```bash
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply chinago --local
npm run dev
```

The Worker expects these bindings:

- `DB` -> D1
- `MEDIA` -> R2
- `AI` -> Workers AI

## 4. AMap verification

Apply for a Web Service API key and set `AMAP_WEB_KEY` in Worker secrets. The resolver uses AMap Places API as the structured verification layer.

Without the key, ChinaGo still extracts place clues with Workers AI, but it deliberately labels the result `AI only` and lowers confidence.

## 5. Connect mobile to Worker

Set:

```env
EXPO_PUBLIC_API_URL=http://127.0.0.1:8787
```

For a physical phone, use a LAN/tunnel URL reachable by the phone.

## 6. Billing — later, after willingness-to-pay validation

Do not block the current MVP on payments.

When payment validation begins:

- iOS: StoreKit / App Store IAP for digital app features.
- Android: Google Play Billing for digital app features.
- Web / eligible external checkout: Paddle.

Map every provider into the existing `entitlements` table rather than making UI features provider-specific.

## Validation commands

After dependencies are installed:

```bash
npm run smoke
npm run check
npm run verify:api
```

`npm run smoke` can run without Expo or Wrangler dependencies and validates the core demo flow plus project configuration. Source screenshots are **not persisted to R2 by default**; set `STORE_SOURCE_IMAGES=true` only when explicit retention is needed for debugging/benchmarking.
