# 07 — Authentication, Billing and Privacy

## Authentication — Clerk

### Product rule

Authentication is optional until a user requests a feature that truly benefits from identity.

Good sign-in triggers:

- cloud sync;
- creating a trip shared across devices;
- restoring purchases/entitlements;
- accessing paid server-side features.

Bad sign-in trigger:

- first app launch;
- first decode;
- copying an address.

### Mobile

Use Clerk Expo SDK. Store session material only through supported secure storage mechanisms. Do not implement custom password handling.

### Backend

Worker validates Clerk tokens/JWT using official Clerk backend mechanisms/JWKS. Protected route middleware returns normalized auth context.

Never trust `userId` sent in body/query parameters.

### Account deletion

Before store release, provide an in-app path to request/delete account-linked ChinaGo data. Deletion should cover:

- saved places/trips;
- entitlements only insofar as legally/operationally possible while preserving required transaction records;
- account-linked resolution/event references per policy.

Clerk account deletion behavior must be coordinated with ChinaGo data deletion.

## Guest mode

Generate a random client ID and store it locally. It supports:

- recent decode history;
- local saved places;
- anonymous usage metrics;
- migration after sign-in.

Guest data should not create a shadow identity based on fingerprinting.

## Billing architecture

### Domain rule

Feature code asks only:

```ts
canUse(feature, entitlement)
```

It must not ask “Did Apple/Paddle say X?”

Normalized entitlement:

```ts
interface Entitlement {
  plan: 'free' | 'trip_pass' | 'pro';
  status: 'active' | 'expired' | 'grace' | 'revoked';
  provider: 'apple' | 'google' | 'paddle' | 'manual';
  startsAt?: string;
  expiresAt?: string;
}
```

### iOS

For digital functionality consumed in the app, use Apple In-App Purchase/StoreKit in the standard compliant path. Do not embed Paddle checkout to unlock native digital features unless a specifically eligible distribution/payment rule is intentionally implemented and reviewed at that time.

### Android

Use Google Play Billing for digital features distributed through Google Play, subject to current Play rules.

### Web

Paddle is appropriate for a future web checkout/subscription/pass flow where permitted. Web entitlements synchronize to the same server-side entitlement table.

### Product decision before implementation

Do not implement checkout until a willingness-to-pay experiment passes. First validate price/offer manually or with a fake-door flow.

## Candidate monetization object

**Trip Pass** is the preferred shape to test because the user job is temporary.

Possible benefits:

- high/batch decode allowance;
- cloud sync;
- offline cards;
- trip board;
- enhanced export/share.

Price is a hypothesis, not a requirement.

## Privacy principles

1. Collect the minimum.
2. Explain screenshot handling next to upload.
3. Do not retain raw source media by default.
4. Do not use user screenshots to train models without explicit separate consent.
5. Never expose another user's inputs.
6. Avoid logging raw content.
7. Give users clear data deletion controls.
8. Publish Privacy Policy and Terms before public store launch.

## User-generated copyrighted content

Users may upload screenshots from social platforms. The product should process them transiently for the user's request. Do not republish those screenshots into public place pages or datasets.

## URL fetching / SSRF

If URL preview is implemented:

- allow only `http/https`;
- block local/private IP ranges;
- enforce DNS/IP re-checks where practical;
- cap redirects;
- cap bytes/time;
- do not execute arbitrary page scripts;
- do not bypass authentication/paywalls/platform controls.

## API privacy

- TLS only;
- CORS appropriate to any future web client;
- auth tokens never in logs;
- R2 object keys random, not user email/file name;
- signed/controlled media access if persisted;
- strip EXIF when processing images when feasible.

