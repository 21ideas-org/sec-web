---
"title": "Core Lightning выпустил 26.06.11 с исправлениями уязвимостей в runes и clnrest, splicing, dual funding, LSPS2, BOLT12, xpay, onchaind, connectd и watchtower"
"description": "Проект сообщает, что точечный релиз 26.06.11 закрывает уязвимости, сообщённые ответственно рядом исследователей, и настоятельно рекомендует обновляться; релиз и фиксы доступны сразу. Те же security-фиксы вышли и в v26.12, поэтому остающиеся на линии 26.06 закрыты без перехода на 26.12. Среди исправленного — runes и clnrest, splicing (резерв канала, проверки сумм и подписей, запрет shutdown при неподтверждённом splice), dual funding и плагин funder, LSPS2 JIT-каналы, BOLT12 offers и invoice request, xpay, разрешение HTLC в onchaind, connectd и penalty-транзакция watchtower, плюс ряд исправлений удалённых крашей; некорректные блоки от Bitcoin-бэкенда больше не роняют lightningd. Тесты к security-фиксам временно не публикуются, чтобы затруднить превращение фиксов в эксплойты. Выпущены воспроизводимые сборки amd64, arm64 и armv7 (Ubuntu 22.04/24.04/26.04, amd64 также Fedora 40) и мультиплатформенные Docker-образы."
"pubDate": "2026-12-15T16:01:11.993Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "core lightning"
"vendor": "Core Lightning (CLN)"
"action": "Операторам узлов Core Lightning без этих исправлений: обновитесь до 26.06.11 как можно скорее; на линии 26.06 фиксы те же, переход на 26.12 не нужен. Перед установкой проверьте подписи манифеста и контрольные суммы по инструкции релиза, передавая оба файла; для ARM-архивов — отдельные файлы SHA256SUMS и их подписи. После обновления websocket-поток уведомлений требует руну с clnrest-notifications вместо listclnrest-notifications, а clnrest-register-path через руну — неограниченную руну; плагины watchtower на хуке commitment_revocation обновите. Установкам с этими исправлениями действий не требуется."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "core lightning|fp:6311f98d02bddd10"
"links":
  - "label": "github.com"
    "url": "https://github.com/ElementsProject/lightning/releases/tag/v26.06.11"
---
