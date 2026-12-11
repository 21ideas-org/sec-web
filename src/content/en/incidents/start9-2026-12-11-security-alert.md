---
"title": "StartOS 0.4.3 released: RPC encryption and fix for outbound gateway and kill switch bypass"
"description": "Start9 released StartOS 0.4.3 with a list of security fixes. Browser and command-line RPC are now encrypted. Routes pushed by a network, as in TunnelVision (CVE-2024-3661), no longer bypass a chosen outbound gateway or its kill switch. If password guessing locks the web UI, you can now sign in from the command line. Kernel CVE fixes are also included. The vendor thanks EZO Labs Security, tcp-raw and dritzps for reporting the issues. Released alongside: start-cli 3.0.0, Start SDK 5.0 (requires StartOS 0.4.3), StartTunnel 1.6.0 and StartOS Registry 1.7.0."
"pubDate": "2026-12-11T17:00:16.505Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startos"
"vendor": "Start9 / StartOS"
"action": "If your StartOS server does not have these fixes, update to 0.4.3; nothing installs until you approve it. Before updating: on a Server Pure, the first start also updates its firmware. The device is offline for up to 5 minutes and shows progress only on its local address, so do not unplug it. If you are coming from a version before 0.4.2, check your services' public domains and turn back on any that were switched off. If you relied on a chosen outbound gateway or kill switch to keep node traffic private, treat that protection as insufficient until you update. Package builders: Start SDK 5.0 works only on StartOS 0.4.3."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2024-3661"
"enPublishedAt": "2026-12-11T17:20:31.275Z"
"links":
  - "label": "x.com - start9labs"
    "url": "https://x.com/start9labs/status/2131433553661657394"
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-os/v0.4.3"
---
