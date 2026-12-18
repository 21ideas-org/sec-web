---
"title": "Bitkey discloses fixed bugs: NFC PIN setup before onboarding and non-secure enrollment nonce for recovery contacts"
"description": "Bitkey's security updates page (latest entry Oct 3, 2026) lists confirmed, already fixed bugs. BKS.2026.10.A: before onboarding, an attacker with an NFC radio in close physical proximity could enable a feature hidden behind a feature flag and set a PIN, which under very specific conditions could later unlock the device. The vendor says this alone does not give access to funds; the worst case is wiping the device or starting a delay & notify recovery, which the customer can cancel after being notified. BKS.2026.08.D: Recovery Contact and Beneficiary enrollment used standard rather than cryptographically secure randomness. Exploitation required compromising Block's internal systems and watching an enrollment in real time; Block confirms this never happened for any customer. The other items (Mobile Pay signed-PSBT cache race, authorization tokens in telemetry, shortened review periods for privileged actions and inheritance claims, release automation key handling, internal service authentication) are assessed by the vendor as not affecting customers and were fixed server-side."
"pubDate": "2026-12-18T13:31:16.522Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "bitkey"
"vendor": "Block / Bitkey"
"action": "Bitkey owners: update the app to version 2026.11.2, which fixes the enrollment nonce generation for Recovery Contacts and Beneficiaries. If you have reason to think someone with an NFC radio had access to your device before you completed onboarding, update the Bitkey firmware to the latest version; production builds no longer allow unlocking by PIN. For the other items (Mobile Pay, telemetry, delay periods, release automation, internal service) the vendor requires no customer action; fixes were deployed server-side."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bitkey|fp:1b19b3d50b40478a"
"enPublishedAt": "2026-12-18T13:40:13.493Z"
"links":
  - "label": "bitkey.world"
    "url": "https://bitkey.world/security-updates"
---
