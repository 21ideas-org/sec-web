---
"title": "BTCPay Server 2.5.1: ужесточены права на данные отчётов и выплат, вход по QR требует подтверждения, preimage скрыты до расчёта платежа"
"description": "Релиз 2.5.1 ужесточает доступ: для отчётов теперь нужно право и на сами данные (интерфейс показывает, какого права не хватает), сброс выплаты в AwaitingApproval или AwaitingPayment требует и права управлять выплатами, и права создавать pull payments, а отзыв одобрения последнего включённого администратора заблокирован и в панели, и в Greenfield API. Вход по QR-коду теперь требует подтвердить показанный аккаунт, а неиспользованные коды и ожидающие подтверждения аннулируются при смене пароля; preimage Lightning-инвойсов скрыты в ответах Greenfield до расчёта соответствующего платежа; добавлены ограничения частоты запросов на добавление пользователей магазина и повторную отправку приглашений, а также ограничения длины полей форм и данных корзины. Уведомления об оплате по serverIpn на Pay Buttons и по notificationURL в анонимных запросах BitPay API больше не отправляются."
"pubDate": "2026-12-17T14:30:03.800Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
  - "developers"
  - "merchant_infra"
"product": "btcpay server"
"vendor": "BTCPay Server"
"action": "Если вы держите BTCPay Server без этих исправлений: разберите breaking changes и обновитесь до 2.5.1. Уведомления через serverIpn на Pay Buttons и notificationURL в анонимных запросах BitPay API игнорируются — переведите их на вебхук магазина или авторизуйте запросы BitPay API; аккаунтам, читающим отчёты, выдайте право и на сами данные; ограничения API-ключей пишите на /api/v1/api-keys с методами BTC-CHAIN и BTC-LN; для Boltcards в Greenfield — onExisting=Reset или UpdateVersion. Отправка из кошелька требует NBXplorer 2.6.27 или новее. Уже обновившимся действий не нужно."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "btcpay server|product-fp:74161f2685dd1cf1"
"links":
  - "label": "github.com"
    "url": "https://github.com/btcpayserver/btcpayserver/releases/tag/v2.5.1"
---
