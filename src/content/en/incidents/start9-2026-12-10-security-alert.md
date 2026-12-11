---
"title": "StartOS 0.4.3: final release ships security fixes previously available only in release candidates"
"description": "Start9 released the final StartOS 0.4.3, bringing the security fixes from earlier release candidates to the stable channel. Per the release notes: on x86 and generic ARM servers, kernel flaws CVE-2026-99284 and CVE-2026-99288 are fixed by updating to the Debian-signed Linux 7.3.4; on Raspberry Pi the kernel is updated to Linux 6.18.65 against CVE-2026-98432, CVE-2026-99284 and CVE-2026-99288. The legacy v1 s9pk package signature did not protect package contents, so a tampered v1 package could pass a trusted-signer check; sideloading such packages is now refused (reported by tcp-raw), and installing from the Marketplace installs exactly the package and version shown. LAN devices can no longer reach the internal container network, WireGuard addresses or services exposed only there, and can no longer forget or repair the data drive while the server starts; those operations and updating from Diagnostic Mode now require the server password (EZO Labs Security, tcp-raw). Registry requests relayed through the server require authentication. Cross-site requests to services protected by HTTP Basic authentication, and forged addresses in X-Real-IP, True-Client-IP, CF-Connecting-IP and Forwarded headers, are refused. Routes pushed by the local network (DHCP option 121, TunnelVision, CVE-2024-3661) no longer bypass a selected outbound gateway or its kill switch for public destinations. Backup operations no longer follow links or open device files placed on the backup target (dritzps). Service isolation is strengthened, and JSON-RPC request bodies before authentication, anonymous WebSocket input and registry error replies are now size-bounded."
"pubDate": "2026-12-10T14:00:53.907Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startos"
"vendor": "Start9 / StartOS"
"action": "StartOS operators: update to the final 0.4.3 release; if you already run it, no action is needed. On Server Pure, the first start after the update also updates firmware (PureBoot start9-30.1.2): the server is offline for up to 5 minutes. Do not unplug or power it off, because an interrupted firmware update can leave it unable to start. Progress is visible only at the server's local network address over http (not https, a public domain or Tor); a notification reports the result when it is back. When upgrading from versions before 0.4.2, check your services' public domains and re-enable any you want to use. Sideloading v1 s9pk packages is now refused."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2026-99284"
"parent": "start9-2026-11-28-security-alert"
"enPublishedAt": "2026-12-10T14:10:22.531Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-os/v0.4.3"
---
