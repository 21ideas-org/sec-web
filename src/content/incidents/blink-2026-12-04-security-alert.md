---
"title": "Blink 3.0.66: фразы восстановления перенесены в keychain устройства, секреты убраны из сохраняемого кэша Apollo, bitcoinjs-lib обновлён до 6.1.10 по GHSA-8vv3-6qpc-gpw6"
"description": "В заметках к релизу Blink 3.0.66 среди исправлений заявлены: перенос per-account мнемоник в react-native-keychain и хранение фраз восстановления в защищённом keychain устройства, исключение секретов и данных других аккаунтов из сохраняемого кэша Apollo, подъём bitcoinjs-lib до 6.1.10 ради GHSA-8vv3-6qpc-gpw6, а также override зависимостей (secp256k1, websocket-driver, cross-spawn) для закрытия audit-advisory. Отдельно добавлена блокировка on-chain отправки на собственный адрес кошелька и проверка слов при восстановлении; остальная часть релиза — переработанный поток отправки и UI. Источник не описывает ни уязвимость в самом Blink, ни эксплуатацию."
"pubDate": "2026-12-04T12:01:08.567Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "blink mobile wallet"
"vendor": "Blink Wallet"
"action": "Если вы пользуетесь мобильным Blink и в вашей установке нет этих исправлений, обновитесь до 3.0.66 обычным путём через магазин приложений при следующей возможности; тем, кто уже на сборке с этими исправлениями, делать ничего не нужно. Перед обновлением убедитесь, что фраза восстановления self-custodial кошелька записана офлайн и проверена. Источник не сообщает об эксплуатации и не указывает срочности."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "blink wallet|GHSA-8VV3-6QPC-GPW6"
"links":
  - "label": "github.com"
    "url": "https://github.com/blinkbitcoin/blink-mobile/releases/tag/beta-3.0.66"
---
