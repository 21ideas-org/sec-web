---
"title": "Liana объяснила, как не переиспользовать затронутый аккаунт Ledger при миграции"
"description": "Liana уточнила процедуру для тех, чей кошелёк требует миграции из-за изъяна Ledger в Taproot и кто хочет и дальше использовать то же устройство Ledger: нужно либо сгенерировать новую мнемонику, либо взять новый аккаунт в смысле BIP-32. Чтобы случайно не остаться на потенциально скомпрометированном аккаунте, источник описывает, как посмотреть используемый сейчас номер аккаунта в интерфейсе Liana. Остальные проверки перед миграцией источник оставляет в своей статье."
"pubDate": "2026-12-14T16:30:18.008Z"
"statusTags": []
"audience":
  - "holders"
"product": "ledger taproot signing"
"vendor": "Liana / Wizardsardine"
"action": "Если ваш кошелёк Liana подлежит миграции из-за изъяна Ledger в Taproot и вы хотите снова использовать это устройство: создайте новую мнемонику либо новый аккаунт BIP-32. Сначала узнайте текущий номер: Settings > Wallet, в «Fingerprint aliases:» найдите свой Ledger — рядом с именем его fingerprint; в «Wallet descriptor:» долистайте до этого fingerprint, ключ выглядит как [fingerprint/48'/0'/N'/2'], где N — номер аккаунта. При создании нового кошелька выберите для этого Ledger другой номер в списке «Key path account:» (по умолчанию Liana ставит Account #0). Прочие проверки перед миграцией — в статье источника."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger|fp:1846079c1143c19b"
"parent": "liana-2026-12-12-security-alert-upd"
"links":
  - "label": "x.com - lianabitcoin"
    "url": "https://x.com/lianabitcoin/status/2132512932172870034"
---
