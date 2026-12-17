---
"title": "BTCPay Server 2.5.1: tighter report and payout permissions, QR sign-in confirmation, preimages hidden until settlement"
"description": "BTCPay Server 2.5.1 tightens access controls. Reports now require permission to access the underlying data in addition to permission to view reports, and built-in reports show which permission is missing. Resetting an in-progress payout to AwaitingApproval or AwaitingPayment now requires permission both to manage payouts and to create pull payments. Revoking approval for the last enabled administrator is blocked in both the dashboard and the Greenfield API. QR-code sign-in now asks users to confirm the account shown, and unused codes and pending confirmations are invalidated when the password changes. Greenfield responses hide Lightning invoice preimages until the corresponding payment settles. The release also adds rate limits on adding store users and resending invitations, as well as length limits for form fields and cart data. Payment notifications are no longer sent for serverIpn on Pay Buttons or notificationURL on anonymous BitPay API requests."
"pubDate": "2026-12-17T14:30:03.800Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
  - "developers"
  - "merchant_infra"
"product": "btcpay server"
"vendor": "BTCPay Server"
"action": "If you run BTCPay Server without these fixes, review the breaking changes and update to 2.5.1. Replace ignored serverIpn or anonymous notificationURL notifications with a store webhook, or authenticate your BitPay API requests. Give accounts that read reports permission to access the underlying data too. Write API-key path restrictions against /api/v1/api-keys, and use method IDs such as BTC-CHAIN and BTC-LN in requests with path-restricted keys. For Boltcards through Greenfield, use onExisting=Reset or onExisting=UpdateVersion as appropriate. The fee-rounding fix for sending from the wallet requires NBXplorer 2.6.27 or later. If you have already updated, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "btcpay server|product-fp:74161f2685dd1cf1"
"enPublishedAt": "2026-12-17T14:40:22.877Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/btcpayserver/btcpayserver/releases/tag/v2.5.1"
---
