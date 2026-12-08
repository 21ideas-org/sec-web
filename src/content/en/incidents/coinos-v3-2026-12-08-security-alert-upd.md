---
"title": "Coinos: Lightning receive preimages depended on a per-server counter that restarted at zero on the new server"
"description": "According to a Coinos commit, a receive preimage was derived from the seed and a counter held in each server's state. On ark2 the counter started again at 0, so invoices reused payment hashes from the old server. Of 66 receive hashes on ark2, 36 matched old-server ones, and 23 of those had already been settled there. Their preimages were therefore already out, and anyone who had seen one could settle the new HTLC. Payers' nodes refuse a hash they have already paid (a 409 response, \"invoice is already paid\"). The fix: v2 preimages mix in the server's key, new actions record preimageV: 2, older ones claim with v1, and rescanLnReceives checks both versions for each index."
"pubDate": "2026-12-08T07:21:22.178Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos v3"
"vendor": "Coinos"
"action": "If you deploy or build Coinos v3 code with Lightning receives, use a build with these fixes (v2 preimages using the server's key, the preimageV record, and rescanLnReceives checking both versions). Without them, receives on the new server reuse old payment hashes. Do not use invoices issued on the new server before the fix to receive payments; issue new ones on the fixed build. If you are already on a build with these fixes, no action is required. See the commit linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:9b09893cd96d71e6"
"enPublishedAt": "2026-12-08T07:30:21.239Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=30fa8a890461e81ece1e788c1b635914841a87db"
---
