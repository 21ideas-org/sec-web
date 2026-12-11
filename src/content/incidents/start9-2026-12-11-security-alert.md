---
"title": "StartOS 0.4.3: шифрование RPC и устранение обхода выбранного исходящего шлюза и kill switch"
"description": "Start9 выпустила StartOS 0.4.3 с перечнем исправлений безопасности: RPC в браузере и командной строке теперь шифруется; навязанные сетью маршруты (как в TunnelVision, CVE-2024-3661) больше не обходят выбранный исходящий шлюз и его kill switch; при блокировке веб-интерфейса из-за подбора пароля вход возможен из командной строки; плюс исправления CVE ядра. Вендор благодарит за сообщения об этих проблемах EZO Labs Security, tcp-raw и dritzps. Вместе с ОС выпущены start-cli 3.0.0, Start SDK 5.0 (требует StartOS 0.4.3), StartTunnel 1.6.0 и StartOS Registry 1.7.0."
"pubDate": "2026-12-11T17:00:16.505Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "startos"
"vendor": "Start9 / StartOS"
"action": "Если ваш сервер на StartOS без этих исправлений — обновитесь до 0.4.3; ничего не устанавливается без вашего подтверждения. Перед обновлением: на Server Pure первый запуск также обновляет прошивку, устройство недоступно до 5 минут, прогресс виден только по локальному адресу — не отключайте питание. Если идёте с версии до 0.4.2, проверьте публичные домены своих сервисов и включите обратно те, что были отключены. Если полагались на выбранный исходящий шлюз или kill switch для приватности трафика ноды, считайте прежнюю защиту недостаточной до обновления. Сборщикам пакетов: Start SDK 5.0 работает только на 0.4.3."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start9 / startos|CVE-2024-3661"
"links":
  - "label": "x.com - start9labs"
    "url": "https://x.com/start9labs/status/2131433553661657394"
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-os/v0.4.3"
---
