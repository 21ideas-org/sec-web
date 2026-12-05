---
"title": "Coinos исправил /migrate: имя для регистратора брали из формы, и любой авторизованный аккаунт мог забрать чужое имя"
"description": "По коммиту Coinos: действие /migrate сообщало регистратору имён, какой v3-идентичности разрешено заявить имя, используя поле username из присланной формы, — поэтому любой вошедший аккаунт мог отправить имя другого пользователя и получить его. Теперь имя берётся из сессии (/me), а при отсутствии сессии действие отклоняется ещё до любого sweeping и flagging."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos ui"
"vendor": "Coinos"
"action": "Если вы разворачиваете или собираете код интерфейса Coinos v3: возьмите сборку с этим исправлением (имя из сессии /me и отказ без сессии до sweeping и flagging) — на коде без него любой авторизованный аккаунт может заявить чужое имя у регистратора. Тем, кто уже на сборке с этим исправлением, действий не требуется. Коммит — ссылка в посте."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:15bb05cb01d33332"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-ui.git/commit/?id=374afce1c93e25373eadce258edaa0398fb99faf"
---
