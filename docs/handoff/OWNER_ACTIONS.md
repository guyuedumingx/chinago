# Owner Actions — Only Things AI Cannot Do Without Account Access

The implementation agent should minimize owner involvement. These are the expected account-level actions.

## GitHub

- provide repo write access to the coding agent/tool or manually push the prepared repo once;
- configure branch protection later if desired.

## Cloudflare

- authorize Wrangler or provide an approved deployment connection;
- create/confirm account resources if the agent cannot;
- provide AMap/Clerk secrets through Cloudflare secret storage, not chat/git.

## Clerk

- create ChinaGo application;
- register final iOS bundle identifier and Android package;
- provide publishable key to mobile env and backend secret/JWT config to Cloudflare secrets.

## AMap

- create Web Service key suitable for server-side place search;
- review production usage/terms before public scale;
- store key as Worker secret.

## Apple

Later, for TestFlight/App Store:

- Apple Developer membership;
- final bundle ID;
- app record/signing/EAS access;
- privacy/support URLs;
- IAP products only after monetization is validated.

## Google Play

Later:

- Play Console account;
- package registration;
- closed testing/release configuration;
- Play Billing only after monetization validation.

## Paddle

Future web monetization only unless current platform rules explicitly support the intended flow. Store Paddle secrets/webhooks server-side.

