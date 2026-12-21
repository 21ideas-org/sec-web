# Tower 21 Web Push pilot

The pilot verifies a manual Web Push on a separate staging origin. A reader does not log in. The operator sends fixed test copy to one registered browser and the click opens a staging incident. Product selection, automatic delivery and analytics are separate work.

## Configure an isolated staging deployment

Use a disposable checkout of the pilot revision and Node.js 22.19 or later. Install the locked dependencies with npm ci. Generate a new VAPID key pair with ./node_modules/.bin/web-push generate-vapid-keys and generate a separate operator token with node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))". Keep the private key and token in the staging service's secret store. Never put them in a shell command literal, site build environment, database export, or issue.

The static site build uses these public variables.

| Variable | Example |
| --- | --- |
| TOWER21_PUSH_SITE_ORIGIN | https://pwa-staging.tower21.org |
| TOWER21_PUSH_API_ORIGIN | https://push-api.staging.example.net |

Before building, add a synthetic staging-only incident at src/content/en/incidents/push-pilot-fixture.md using the frontmatter example tests/fixtures/site-generated-alert-en-v1.md. Run npm run build with only the two public variables above and serve dist/ at the configured site origin. Verify that /en/incidents/push-pilot-fixture/ is accessible. Do not commit the staging fixture. Use a separate static host or artifact for staging, with no DNS or GitHub Pages changes to production. Staging pages carry noindex. Opening the bot in --dry-run still publishes incident content to the live site.

Run the service with the same two origin settings and the following additional configuration:

| Variable | Value |
| --- | --- |
| TOWER21_PUSH_MODE | staging |
| TOWER21_PUSH_PORT | Loopback HTTP port, default 8787 |
| TOWER21_PUSH_DB | Absolute path in a dedicated private writable directory |
| TOWER21_PUSH_VAPID_PUBLIC_KEY | Staging public key |
| TOWER21_PUSH_VAPID_PRIVATE_KEY | Staging private key |
| TOWER21_PUSH_VAPID_SUBJECT | mailto: address of the staging operator |
| TOWER21_PUSH_OPERATOR_TOKEN | Staging operator secret |
| TOWER21_PUSH_TEST_PATH | /en/incidents/push-pilot-fixture/ |
| TOWER21_PUSH_PROVIDERS | apple,google by default; use a comma-separated subset to restrict the pilot |

Start with node push-pilot/serve.mjs. Terminate TLS at the staging proxy and forward only to the service on loopback. The reader-facing API grants CORS to the configured site origin. Keep raw request bodies, Authorization headers and URLs containing subscription IDs out of proxy and access logs. No endpoint or token is recorded in application logs. The service refuses production mode and known production origins. SQLite persists up to 20 subscriptions, and the manual sender limits concurrent calls to five. There is no scheduled sender.

## Verify a test delivery

1. On iPhone, open the staging site in Safari, use Share → Add to Home Screen, and open Tower 21 from the icon. Use Android Chrome for the Android check. Open /subscribe/ or /en/subscribe/ from the staging app.
2. Tap Enable notifications and allow the system prompt. A successful registration shows the browser's subscription ID. Share only that ID with the staging operator.
3. Use the ID and the operator token from local secure configuration to POST to the operator route. A 202 confirms acceptance by the push provider. Confirm the visible notification manually with the app closed and the screen locked. Tapping it must open the staging incident.

       curl --silent --show-error --fail --output /dev/null \
         --write-out '%{http_code}\n' \
         --request POST \
         --header "Authorization: Bearer $TOWER21_PUSH_OPERATOR_TOKEN" \
         "$TOWER21_PUSH_API_ORIGIN/operator/test/$TOWER21_PUSH_SUBSCRIPTION_ID"

4. Check denied permission, a retry when the browser created a subscription but the service could not confirm it, and Disable notifications. If the browser still has a push endpoint after settings were cleared, reset that subscription before enabling again. An already accepted test notification may arrive after you disable. The staging host, environment variables and test device checks are owner rollout work.

## Recover a pilot slot after lost browser data

Revoking an endpoint in a browser that no longer has its management secret can leave an old registration in the staging database. At the 20-registration limit, this can prevent a fresh registration. If the operator knows the old subscription ID and the tester confirms that they revoked it, use the same operator test command for that old ID. An expired-endpoint response removes the old record and frees a slot. Retry registration on the device.

If the old ID is unknown or its provider does not report expiry, the owner can move the isolated pilot to a fresh SQLite path and ask the test group to enroll again. Stop the old staging service first and keep its database out of the new service. This recovery affects only the disposable staging registry.

For local verification run npm test, npm run check and npm run build. Fixtures use simulated provider responses and never send real test notifications.
