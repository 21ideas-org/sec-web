---
"title": "Coinos v3: Lightning sends via the retired Ark server hung forever and coins were never returned; 40 sends held"
"description": "Per a Coinos commit: the old Ark server has had no Lightning node behind it since 12-04, yet it cosigned the HTLCs of users' sends and answered InitiateLightningPayment \"ok\" although no payment attempt exists, so every CheckLightningPayment returned NOT_FOUND. That error bypassed the expiry check at the 'initiated' step, so the send was polled forever: the coins were not released even after the HTLC expired, and could not be moved. Two community members reported stuck amounts of 39,734 and 5,397 sats. Since 12-05, 40 sends on the old server are held this way. The fix: on NOT_FOUND the server now revokes the HTLC, refunding one with no payment attempt and refusing one it paid. Other errors still wait as before."
"pubDate": "2026-12-11T16:10:50.404Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos v3"
"vendor": "Coinos"
"action": "If you deploy or build Coinos v3 code with Ark features and Lightning sends: take a build that includes this fix (revoke the HTLC on NOT_FOUND: refund when no payment attempt exists, refuse when it was paid). Without it, sends through the retired server are polled forever and their coins stay held and cannot be moved. If you are already on a build with this fix, no action is needed. See the commit linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:8ab3bb8acba77da9"
"enPublishedAt": "2026-12-11T16:20:17.475Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=a27d00763a9800fcf24b7bf17be5cf18554f6429"
---
