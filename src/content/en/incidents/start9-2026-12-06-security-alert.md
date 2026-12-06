---
"title": "StartOS 0.4.3-rc.5: fixes package signature check bypass, Marketplace package substitution and LAN access to the container network"
"description": "Start9 has released StartOS 0.4.3-rc.5. According to the release notes, the signature on legacy v1 s9pk packages did not protect their contents, so a tampered v1 package could pass a trusted-signer check. Sideloading such packages is now refused (services installed before upgrading from 0.3.5 still migrate). Installing from the Marketplace now installs exactly the package shown and refuses a downloaded package for a different service or version (reported by tcp-raw).\n\nDevices on the local network can also no longer reach the server's internal container network, its WireGuard addresses, or services and ports exposed only there (reported by tcp-raw). Backup operations no longer follow links or open device files placed on the backup target (reported by dritzps). A service can no longer make StartOS kill unrelated system processes or unmount paths outside the service. Service isolation has been strengthened when StartOS prepares container filesystems and reads container metadata and crash logs.\n\nIn addition, authenticated observations, terminal connections and file continuations now stop when access is revoked, anonymous WebSocket continuation input is bounded, and startup RPC attempts no longer spawn clock-check subprocesses. The release is marked as an rc."
"pubDate": "2026-12-06T00:21:03.447Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startos"
"vendor": "Start9 / StartOS"
"action": "StartOS operators: update to 0.4.3-rc.5; if you have already updated to it, no action is needed. On Server Pure, the first start after the update also updates the firmware (PureBoot start9-30.1.2): the server is offline for up to 5 minutes. Do not unplug or power it off, as an interrupted firmware update can leave it unable to start. Progress is visible only at the server's local network address over http (not https, a public domain or Tor). After the update, sideloading v1-format packages is refused; services installed before upgrading from 0.3.5 still migrate. If upgrading from a version before 0.4.2, check your services' public domains and turn back on any you need."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2026-99284"
"parent": "start9-2026-11-28-security-alert"
"enPublishedAt": "2026-12-06T00:30:19.477Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-os/v0.4.3-rc.5"
---
