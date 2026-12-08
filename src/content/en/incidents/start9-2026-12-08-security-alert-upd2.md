---
"title": "start-registry 1.7.0 restricts package removal: a signer can no longer remove an entire package"
"description": "According to the release's Security section, removing an entire package now requires a registry admin, while a package signer can remove only versions within their authorized version range. The issue was reported by tcp-raw. The release also changes the privacy model: privacy is now set per s9pk. A private s9pk is hosted encrypted, and the registry reveals it and its key only to admins, signers authorized for its version, and the reader keys it lists. Package-level package access commands are removed, and admins manage the reader key directory with admin reader commands. The release also fixes opening a public registry in the marketplace when the registry is behind an HTTPS reverse proxy. This affects operators who run their own start-registry instance serving StartOS servers."
"pubDate": "2026-12-08T22:50:22.982Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "start-registry"
"vendor": "Start9 / StartOS"
"action": "If you run your own start-registry instance without these fixes, update it to 1.7.0 and verify the package checksums before installing. After updating, separately set up your access settings again under the new model: package-level package access commands are removed, privacy is set per s9pk, and the reader key directory is managed with admin reader commands. If you only use a public registry and do not run your own instance, no action is required. The release does not state how urgent the update is."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start-registry|fp:e95dd7c98222b022"
"enPublishedAt": "2026-12-08T23:00:20.307Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-registry/v1.7.0"
---
