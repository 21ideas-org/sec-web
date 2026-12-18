---
"title": "Specter DIY strengthens independent change-output verification in v1.10.5"
"description": "Per the source, a wallet that over-trusts metadata from the software building a transaction could misclassify an output as change and hide it from the main confirmation screen. In that scheme, a compromised computer could swap the change address for an attacker-controlled one and supply false metadata. The user could then sign the transaction without noticing, with no need to break Bitcoin cryptography or know the seed. According to the same text, Specter DIY v1.10.5 strengthens these checks so that certain misclassified outputs do not stay hidden."
"pubDate": "2026-12-18T10:01:16.931Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "specter diy firmware"
"vendor": "Specter Desktop"
"action": "If you sign transactions on Specter DIY, update the firmware to v1.10.5. For installations without these fixes, this adds independent verification of change outputs. If you already have these fixes, no action is needed. Links to the original post and the related pull request are included in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "specter diy firmware|fp:3e0a4d24e95f7bd0"
"enPublishedAt": "2026-12-18T10:10:16.490Z"
"links":
  - "label": "x.com - SpecterDIY"
    "url": "https://x.com/SpecterDIY/status/2133863783298945247"
  - "label": "github.com"
    "url": "https://github.com/cryptoadvance/specter-diy/pull/387"
---
