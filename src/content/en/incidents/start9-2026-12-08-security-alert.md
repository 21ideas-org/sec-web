---
"title": "StartOS 0.4.3-rc.6: Raspberry Pi kernel fixes three CVEs; release also addresses cross-site requests to Basic auth services, client IP spoofing and unauthenticated registry relaying"
"description": "Start9 has released StartOS 0.4.3-rc.6, which is marked as a release candidate (rc). The Raspberry Pi kernel is updated to Linux 6.18.65, fixing CVE-2026-98432, CVE-2026-99284 and CVE-2026-99288. On x86 and generic ARM servers, kernel vulnerabilities are fixed by updating to Debian-signed Linux 7.3.4.\n\nAccording to the release notes:\n- Registry requests relayed through the server now require authentication. Previously, anyone who could reach its interface could direct the server to connect to hosts on its own network (reported by EZO Labs Security).\n- WebSocket connections and state-changing requests, such as form submissions, sent by another website to a service interface protected by HTTP Basic authentication are now refused.\n- Clients can no longer pass a forged address to services in X-Real-IP, True-Client-IP, CF-Connecting-IP or Forwarded headers.\n- Limits on incoming JSON-RPC request bodies before authentication and decoding, anonymous WebSocket continuation input and registry error replies prevent unbounded memory use.\n\nThe release retains previously described rc.4 and rc.5 fixes covering v1 s9pk signatures, Marketplace package substitution, local-network access to the internal container network and the drive, the TunnelVision kill switch bypass (CVE-2024-3661), and backup operations."
"pubDate": "2026-12-08T18:41:17.806Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startos"
"vendor": "Start9 / StartOS"
"action": "StartOS operators: update to 0.4.3-rc.6, especially on Raspberry Pi 4, where the kernel is updated. If you have already updated, no action is needed.\n\nOn Server Pure, the first start after the update also updates the firmware (PureBoot start9-30.1.2). The server will be unavailable for up to 5 minutes. Do not disconnect power: an interrupted update can leave the server unable to start. Progress is visible only at the server's local address over http (not https, a public domain or Tor). A notification will arrive after completion.\n\nIf upgrading from a version before 0.4.2, check your services' public domains and re-enable those you need."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2026-99284"
"parent": "start9-2026-11-28-security-alert"
"enPublishedAt": "2026-12-08T18:50:26.782Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-os/v0.4.3-rc.6"
---
