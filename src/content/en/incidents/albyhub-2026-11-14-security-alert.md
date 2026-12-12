---
"title": "Alby Hub v1.24.7 fixes crashes triggered by malformed NIP-47 requests"
"description": "Alby’s security update also fixes a panic when an Authorization header has no token and returns errors for unknown methods and invalid JSON. The patch prevents settlement of canceled self-paid hold invoices, improves swap validation and claim retries, and stops the LDK backend from checking on-chain sends against an external mempool API. Alby credits outside researchers for security scans. The release notes do not specify which issues the researchers found or report any exploitation."
"pubDate": "2026-11-14T16:51:17.160Z"
"statusTags": ["patch_available"]
"audience": ["holders","node_operators"]
"product": "alby hub"
"vendor": "Alby Hub"
"action": "If you keep funds in your own Alby Hub and your build lacks these fixes, update promptly. Follow Alby’s instructions to verify and import the signing key, check the manifest signature and compare the archive’s SHA-256 checksum with the signed manifest before running it. After updating, check your connected apps and Lightning channels. If your build already includes these fixes, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "alby hub|product-fp:0780426ae4cb8f47"
"links": [{"label":"github.com","url":"https://github.com/getAlby/hub/releases/tag/v1.24.7"}]
"enPublishedAt": "2026-12-12T12:44:32.879Z"
---
