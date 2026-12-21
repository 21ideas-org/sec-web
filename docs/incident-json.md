# JSON-лента оповещений

[English](incident-json.en.md)

[JSON-лента](https://tower21.org/incidents.json) содержит текст оповещений и рекомендации, когда они есть. Выбирайте продукты и темы по полю `productIds`. Приложение может показать только заголовок и ссылку или добавить `description` и `action`. Для этого не нужно загружать страницу оповещения или разбирать RSS.

**Сохраняйте предупреждения даже в кратком виде.** Если `unsafeInstruction` или `hijacked` имеет значение `true`, в `description` и `action` вместо исходного текста приходят предупреждение и совет, как избежать опасности. Покажите оба поля перед заголовком. Подробности доступны по ссылке `url`. Отсутствие флагов не гарантирует безопасность.

## Как получать новые оповещения

У [обновления Bisq](https://tower21.org/ru/incidents/bisq-2026-11-20-security-alert-upd/) сразу две метки. Вот несколько полей этой записи.

```json
{
  "id": "bisq-2026-11-20-security-alert-upd",
  "url": "https://tower21.org/ru/incidents/bisq-2026-11-20-security-alert-upd/",
  "productIds": [
    "bisq",
    "dependencies"
  ]
}
```

Скрипт отслеживает `bisq`, `dependencies`, `ledger` и `mynode`. Достаточно совпадения с любой меткой. Обновление Bisq учитывается один раз.

Сохраните код в `check.mjs` и запустите `node check.mjs` в отдельном каталоге с Node.js 22 или новее. Первый запуск покажет число совпадений и запишет их ID в `.bsw-ru.json`. Следующие запуски из того же каталога выведут только новые совпадения, начиная с самого раннего. Сюда может попасть и старая публикация, если ей добавили нужную метку.

```js
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const url = 'https://tower21.org/incidents.json';
const showDetails = true;
const wanted = new Set(['bisq', 'dependencies', 'ledger', 'mynode']);
const file = '.bsw-ru.json';
const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
const headers = previous?.etag ? { 'If-None-Match': previous.etag } : {};
const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
if (response.status === 304) process.exit(0);
if (!response.ok) throw new Error(`HTTP ${response.status}`);

const { version, items } = await response.json();
if (version !== 2 || !Array.isArray(items)) throw new Error('Expected JSON v2');

const byId = new Map(items.map(item => [item.id, item]));
const seen = new Set(previous?.ids);
for (const item of items.toReversed()) {
  if (seen.has(item.id) || !item.productIds.some(id => wanted.has(id))) continue;
  const root = byId.get(item.parent);
  if (previous) {
    const warning = item.unsafeInstruction || item.hijacked;
    const details = [item.description, item.action];
    const lines = warning ? [...details, item.title] : [item.title];
    if (showDetails && !warning) lines.push(...details);
    lines.push(item.url, root?.url);
    console.log('%s', lines.filter(Boolean).join('\n'));
  }
  seen.add(item.id);
}
if (!previous) console.log('Initial matches:', seen.size);

const next = { etag: response.headers.get('etag'), ids: [...seen] };
writeFileSync(file + '.tmp', JSON.stringify(next));
renameSync(file + '.tmp', file);
```

Укажите `showDetails = false`, чтобы скрыть описания и рекомендации обычных оповещений. Предупреждения останутся.

У каждого обновления свои `id` и `url`. Чтобы исключить дубли, сверяйте `id`. Значения `parent` и `incidentKey` могут совпадать у нескольких обновлений. Если исходное оповещение есть в ленте, скрипт выведет и ссылку на него.

## Как часто проверять ленту

- Для начала проверяйте ленту раз в 10 минут. Сейчас это срок кеширования на сайте (`Cache-Control: max-age=600`).
- На сервере сохраняйте `ETag` и передавайте его без изменений в `If-None-Match`. Ответ `304 Not Modified` приходит без тела. В браузере используйте обычный `fetch` и встроенный кеш.
- Запускайте по одной проверке за раз. Для каждой ленты и набора подписок задайте отдельное имя файла в `file`. После ошибки повторите запрос позже с последним успешно сохранённым состоянием.
- Если бот отправляет оповещения в чат, сохраняйте `id` каждой публикации после успешной отправки. Обновляйте `ETag` только после обработки всей ленты.

## Какие оповещения входят в ленту

Как и в [общую RSS-ленту](https://tower21.org/rss.xml), в JSON попадают все оповещения и обновления, у которых есть страницы на сайте. Черновики и внешняя хроника исключены. Публикации отсортированы по убыванию `pubDate`, при совпадении времени — по возрастанию `id`.

## Формат JSON

Корневой объект содержит `version` (целое число `2`) и `items` (массив публикаций). Для пустой ленты сайт отдаёт `{"version":2,"items":[]}`.

| Поле | Значение |
| --- | --- |
| `id`, `url`, `title` | Постоянный ID публикации, абсолютный адрес страницы и заголовок. Если храните публикации на нескольких языках, включите в ключ язык ленты и `id`. |
| `description` | Обязательная строка с описанием на языке ленты. У старых оповещений может быть пустой. |
| `action` | Строка с рекомендацией. Если её нет или она пустая, поле опускается. При предупреждении оба текстовых поля всегда заполнены. |
| `pubDate` | Время публикации в UTC в формате ISO 8601 с миллисекундами. В RSS миллисекунды отбрасываются. |
| `statusTags` | Массив подтверждённых для этой публикации фактов из набора `exploitation_confirmed`, `patch_unavailable`, `patch_available`. Пустой массив не подтверждает безопасность. |
| `audience` | Массив известных групп: `holders`, `node_operators`, `developers`, `merchant_infra`. Общая и неизвестные аудитории не добавляют группу. |
| `links` | Массив объектов `{label, url}` со ссылками из публикации. Допускаются абсолютные HTTP(S)-адреса без учётных данных. Ссылки с буквальными управляющими символами ASCII (C0 и DEL) опускаются. Процентное кодирование сохраняется. Поддерживаемые ссылки на один и тот же пост X сведены к одной канонической. |
| `productIds` | Обязательный массив уникальных ID подписок этой публикации. Пустой массив сохраняет анонс в общей ленте. У обновления может быть свой набор. |
| `product`, `vendor` | Необязательные строки. Отображаемые названия продукта и указанного в публикации вендора/источника. Известные варианты нормализуются, неизвестные сохраняют написание. |
| `incidentKey`, `parent` | Необязательные строки. `incidentKey` объединяет публикации об одном инциденте. У обновления `parent` содержит ID исходного оповещения. Самого оповещения в ленте может не быть. |
| `unsafeInstruction`, `hijacked` | Необязательные флаги со значением `true`. Первый отмечает опасную инструкцию в сообщении и скрывает статусы. Второй отмечает признаки компрометации официального аккаунта. При любом предупреждении `links` пуст. |

Игнорируйте неизвестные поля, чтобы приложение поддерживало расширения JSON v2. Выводите строки как обычный текст с сохранением переносов строк. Отключите автоматическое создание ссылок. Для перехода к публикации используйте `url`, для источников — `links`. В некоторых названиях точки заменены на `[.]`. Тело Markdown-файла в ленту не входит.

Обязательные массивы присутствуют, даже когда пусты. Необязательные поля без значения опускаются. Формат не использует `null`. Факты относятся к конкретной публикации. Последующие обновления доступны отдельными элементами.

При перепубликации укажите Tower 21 (прежнее название — Bitcoin Security Watcher) и сохраните атрибуцию из оригинала. Дайте ссылки на оповещение (`url`) и [лицензию CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Отметьте изменения, включая перевод.

## ID продуктов и тем

Все значения `productIds` есть в [каталоге подписок](https://tower21.org/ru/subscribe/). Для программного доступа используйте ключи [реестра в формате JSON](../src/data/product-subscriptions.json).
