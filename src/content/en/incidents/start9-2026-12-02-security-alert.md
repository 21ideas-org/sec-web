---
"title": "StartWRT 1.5.0: router kernel patched for two CVEs, trust in emSign root CA removed, diagnostics and RPC fixes"
"description": "Start9 has released StartWRT 1.5.0 for its router. The router kernel is updated to fix CVE-2026-99284 and CVE-2026-99288 (NoisyTCP), which, according to the release notes, can allow local takeover or a remotely triggered crash. The release also stops trusting the emSign ECC Root CA - G3 certificate authority, which browsers distrusted after keys for intermediate authorities it signed were compromised. Support diagnostics now hide the sites in DNS query logs and .lan and .local device names, and the PPPoE password is no longer shown in the WAN IPv4 summary. Log connections with expired or revoked credentials are rejected, and incoming JSON-RPC request bodies are now size-limited before authentication and decoding to prevent unbounded memory use."
"pubDate": "2026-12-02T18:41:04.682Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startwrt"
"vendor": "Start9 / StartOS"
"action": "StartWRT router operators: update to 1.5.0, either through the built-in update or by reflashing with the microSD image from the release, and verify the checksums. If you have already updated, no action is needed. If the web interface is blocked because of too many login attempts, Sign in from the command line shows a startwrt-cli auth key add command that enrolls the browser without a password. The auth session list and kill commands are replaced by auth key list and auth key remove. The startwrt-cli --host option now takes the router's base URL instead of its /rpc/v1 endpoint."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2026-99284"
"parent": "start9-2026-11-28-security-alert"
"enPublishedAt": "2026-12-02T18:50:17.584Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-wrt/v1.5.0"
---
