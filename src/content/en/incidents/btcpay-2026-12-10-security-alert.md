---
"title": "BTCPay Server 2.5.0 released with security fixes; vendor recommends all server operators update"
"description": "The BTCPay Server team says release 2.5.0 includes security fixes and recommends that all server operators update. The release also adds API key expiration and endpoint restrictions, an option to disable the admin interface, and a Security switch plugin that can disable affected plugins or lock down the server itself when a security advisory affects an installation and the operator is not available. The team reports closing more than 380 security advisory reports since September, over 180 of them since 2.4.7. Details of the underlying flaws are not disclosed in the announcement. The release contains several breaking changes."
"pubDate": "2026-12-10T18:20:56.825Z"
"statusTags":
  - "patch_available"
"audience":
  - "merchant_infra"
"product": "btcpay server"
"vendor": "BTCPay Server"
"action": "If you run BTCPay Server without these fixes, first review the list of breaking changes in the release notes (linked in the post) to check whether you depend on any removed features, then update to 2.5.0. If you have already updated, no action is needed. Optionally, limit API keys by expiration and endpoint set. If the server is used only as a payment backend for another app, you can disable the admin interface; this also turns off browser sign-in, account recovery and the interactive API docs, while Greenfield, public payment pages such as checkout, and background payment processing keep working."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "btcpay server|product-fp:a085971d98ca13bb"
"enPublishedAt": "2026-12-10T18:40:14.520Z"
"links":
  - "label": "x.com - BtcpayServer"
    "url": "https://x.com/BtcpayServer/status/2131090009902235719"
  - "label": "blog.btcpayserver.org"
    "url": "https://blog.btcpayserver.org/btcpay-server-2-5-0/"
---
