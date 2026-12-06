---
"title": "StartWRT 1.5.1 fixes Security Profile isolation: a device could take over other devices' names and permissions"
"description": "StartWRT 1.5.1 contains security fixes for local name resolution. A device can no longer claim a name that belongs to another device, another Security Profile or the router itself, including the name used for web proxy auto-discovery. It also can no longer look up names served only to another profile's network through the DNS publishing port. Device permissions (automatic port forwarding, DNS record publishing and IPv6 router advertisements) now apply only on the Security Profile where they were allowed. Previously, a device on another profile could copy an allowed device's MAC address to open, take over or close its port forwards, publish or remove its DNS records, send router advertisements, or redirect its IPv6 published ports. Devices on a profile with WAN Access set to None can no longer open automatic port forwards. For profiles routed through an Outbound VPN, the router no longer tests the speed of looked-up addresses over the WAN or sends traffic to them outside the tunnel; this could reveal which sites devices visit. A patched release is available as a sysupgrade image and as an image for a fresh install."
"pubDate": "2026-12-06T04:40:59.774Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startwrt"
"vendor": "Start9 / StartOS"
"action": "If your node or payment setup runs behind a StartWRT router without these fixes, update to 1.5.1 soon, using the built-in update or the sysupgrade image. After updating, review device permissions: permissions granted earlier stay on the profile that holds all of the device's reserved addresses and published ports, otherwise they are moved to Admin. Turn them on again for a device that is on another profile. Setups that are already updated need no further action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "startwrt|fp:538a6a3f865c0f0c"
"enPublishedAt": "2026-12-06T04:50:15.593Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-wrt/v1.5.1"
---
