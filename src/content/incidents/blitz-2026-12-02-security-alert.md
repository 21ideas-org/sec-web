---
"title": "Blitz Wallet: исправлена проверка Branta, помечавшая «verified» не того получателя (подмена адреса в BIP-21)"
"description": "В предварительной сборке Blitz Wallet для Android (Android-v0.7.17-pre9) исправлен дефект, при котором проверка Branta помечала «verified» другого получателя, а не того, которому шёл платёж, — при подмене адреса в BIP-21. По записям выпуска проверка Branta также переписана на 4.x SDK. Это означает, что индикатор подтверждения получателя мог давать ложную уверенность при отправке."
"pubDate": "2026-12-02T18:20:59.255Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "blitz wallet"
"vendor": "Blitz Wallet"
"action": "Если вы пользуетесь Blitz Wallet на Android и полагаетесь на индикатор проверки Branta: до перехода на сборку с этим исправлением не считайте пометку «verified» подтверждением адреса — сверяйте адрес получателя вручную из независимого источника перед отправкой, особенно при оплате по ссылкам и QR формата BIP-21. Установите сборку с этим исправлением (предварительная Android-v0.7.17-pre9), когда она вам доступна; если у вас уже сборка с этими исправлениями, действий не требуется."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "blitz wallet|product-fp:27c4618a38f8ad4b"
"links":
  - "label": "github.com"
    "url": "https://github.com/BlitzWallet/BlitzWallet/releases/tag/Android-v0.7.17-pre9"
---
