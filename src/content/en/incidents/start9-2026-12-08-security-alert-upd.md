---
"title": "StartTunnel 1.6.0 fixes IPv6 pinhole permission bypass and restricts device connections across subnets"
"description": "Start9 lists security fixes for StartTunnel in release 1.6.0. Devices without permission to forward ports automatically can no longer open IPv6 pinholes through PCP, and an IPv6 pinhole that remaps its port no longer also exposes the internal port directly. The release notes credit tcp-raw with reporting both issues.\n\nDevices can now open connections only to devices in their own subnet, while published ports remain reachable from every subnet. Each subnet now has its own DNS records, a device allowed to inject records can change only those it injected, and a subnet's resolver no longer answers devices on other subnets.\n\nWeb UI login rate limits now depend on whether the client is on a private network, so password guessing from the internet no longer blocks logins over WireGuard. Password guessing also no longer delays port-mapping requests from StartOS. JSON-RPC request bodies are now size-limited before authentication and decoding.\n\nThe source does not mention any exploitation."
"pubDate": "2026-12-08T22:50:22.982Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "starttunnel"
"vendor": "Start9 / StartOS"
"action": "If you publish node services through StartTunnel on a VPS: update start-tunnel to 1.6.0 and restart the service. Then review your published ports and pinholes, and close any that are unneeded: devices without automatic forwarding permission could have opened IPv6 pinholes, and a port-remapping pinhole could also have exposed the internal port.\n\nNote the behavior changes: device-to-device connections are limited to the same subnet (published ports remain reachable from all subnets). DNS records are now per subnet, with existing hand-added records copied to every subnet.\n\nIf you suspect a device's keys have been accessed, run start-tunnel device rotate-keys for that device. Its IP addresses, published ports and pinholes are kept.\n\nIf you are already on 1.6.0 and have restarted the service, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "starttunnel|fp:6bd62b55125e2f00"
"enPublishedAt": "2026-12-08T23:10:19.776Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-tunnel/v1.6.0"
---
