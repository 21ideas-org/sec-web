# AGENTS.md

`sec-web` — публичный статический сайт `tower21.org`. Канонические публикации
об инцидентах автоматически создаёт
[`sec-watcher-bot`](https://github.com/21ideas-org/sec-watcher-bot): immutable Markdown
пишется create-only запросом в `sec-web/main`, а парное Telegram-уведомление ссылается
на его permalink. Редакционные новости проекта ведутся вручную в отдельных коллекциях
по [инструкции редактора](docs/project-updates.md).

Implementation work приходит только из central tracker
[`21ideas-org/sec-watcher-bot`](https://github.com/21ideas-org/sec-watcher-bot/issues).
Issue обязан содержать применимые решения website delivery plan; не достраивать target
по комментариям вне текущего issue или произвольному описанию.

## Safety contract

- Content schema проверяет обязательную форму и оставляет status-словари открытыми:
  неизвестные statusTags, legacy urgency и значения status-осей принимаются как строки,
  но не публикуются и не создают claims или цвет. Неверная форма останавливает
  check/build; schema errors не проглатывать.
- В bot-generated incident content `reason`, raw model links и URL без cross-check не
  публикуются: ссылки приходят только из validated `links[]`, hijack banner строится
  кодом из trusted `vendor`. Human-maintained archive отдельно использует доверенный
  `sourceUrl`; не переносить этот путь в автоматическую доставку.
- Slug равен basename Markdown file. Папка не входит в route. Никогда не переименовывать
  опубликованный basename/permalink.
- RU reader загружает только `src/content/incidents/` и `src/content/archive/`; EN v1
  берёт статьи только из `src/content/en/incidents/`; для общих ID подписок использует поле
  `product` опубликованной русской пары. Одинаковый basename в локалях обязан
  давать независимые collection IDs и routes `/incidents/<slug>/` и
  `/en/incidents/<slug>/` без утечки контента между ними.
- Ручные EN-хроники — отдельная strict collection `enArchive` из `src/content/en/archive/`:
  только external source references, без своих страниц, RSS, audience или счётчика.
- EN v1 artifact — строгий immutable frontmatter contract с обязательным
  `enPublishedAt >= pubDate`; private evidence и неизвестные поля останавливают build.
  Artifact frontmatter-only: непустое Markdown body также останавливает build, а не
  публикуется и не отбрасывается молча. Общие EN RSS и JSON читают готовые EN artifacts
  по frozen `enPublishedAt`. В RSS обычной сборки публичный `link` использует `tower21.org`,
  а GUID сохраняет прежний origin `https://sec.21ideas.org` и прежний путь.
  Правило применяется и к новым элементам, чтобы GUID не зависели от даты сборки.
  Точные slug ручного импорта из
  `src/data/en-historical-import.json` исключены из этих двух лент. Страницы остаются
  доступны. HTML-лента, счётчики и история треда охватывают весь корпус. Продуктовые EN RSS включают импорт
  с исходным `pubDate` и сохраняют путь английской страницы и тот же GUID.
  Новые updates к импортированному root не наследуют исключение. Происхождение и
  ручная Tangem identity — в `docs/en-historical-import.md`; producer schema не менять.
  `hreflang` выводится только когда реально существуют оба locale artifacts с
  одинаковым basename.
- Incident filename: `<product>-<YYYY-MM-DD>-<short>.md`; date — UTC frozen logical
  publication time, известное до GitHub/Telegram network calls. Archive сохраняет свой
  `<YYYY-MM-DD>-<name>` naming.
- `parent` у update равен root slug. Orphan должен остаться видимой самостоятельной
  страницей, а не уронить build; RU counter и статистика используют тот же fallback.
- Статические JSON-ленты используют тот же отбор и порядок, что и общие RSS своего языка.
  Публичные поля, точность времени и правила ссылок закреплены в [контракте JSON](docs/incident-json.md).
- `external: true` одновременно отключает собственную incident page и RSS, исключает
  запись из counter и направляет link на `sourceUrl`. Не разъединять эти следствия.
- Общая русская подписка охватывает всю историю собственных публикаций, включая
  отдельные обновления. Черновики и внешняя хроника исключены.
  Порядок — по убыванию `pubDate`, при равенстве дат — по возрастанию basename ID.
  RU RSS пропускает legacy broad-аудиторию.
  RSS и JSON v2 используют один набор подписок по slug. Запись с пустым набором подходит общим лентам.
  Продуктовые RSS создаются по каноническим ID и охватывают всю историю подходящих публикаций.
  Порядок — по времени элемента убывающе, затем по basename ID возрастающе. До первого
  оповещения XML содержит одну служебную запись. Во всех RSS для оповещений
  зарезервированы префиксы категорий `product:`, `vendor:` и `product-id:`. Правила
  экранирования audience и регистрации ID описаны в
  [контракте RSS](README.md#фильтрация-rss-по-продукту).
- Counter считает от первого post последнего thread; facts описывают отдельную
  публикацию, а не агрегированное текущее состояние инцидента.
- EN thread identity — общий root slug (`parent ?? id`). Пока локального EN root нет,
  update остаётся видимым и ведёт к RU history только при существующей RU root page;
  иначе он остаётся видимым без битой ссылки. Известный RU root `pubDate` фиксирует
  дату incident даже без собственной RU page, поэтому поздний EN root не меняет count
  или chronology.

## Current schema и delivery

- `unsafeInstruction?: boolean` — предупреждение об опасной инструкции в конкретном
  сообщении, не вывод об угоне аккаунта. `true` скрывает source links и status facts
  во всех consumers через `src/source-links.ts` и `src/status.ts`; legacy RU Markdown
  body также не рендерится на странице и в RSS для этого marker. Нейтральный текст
  задаёт `src/instruction-safety.ts`, vendor выводится escaped. `hijacked: true`
  сохраняет legacy warning и links policy; оба marker `true` запрещены schema.
  Missing/false не означает безопасность. EN contract остаётся strict; `reason` и
  `instructionEvidence` публично не выводятся. Reader поставляется до нового producer;
  существующий immutable content и frozen fixtures не переписываются.
- `statusTags?: string[]` — optional supported facts. Наличие, включая `[]`, полностью
  отключает legacy fallback. Unknown IDs не печатаются и не создают claims; неверная
  форма останавливает build. Единственная presentation boundary — `src/status.ts`.
- Для legacy content без `statusTags` каждая explicit status-ось блокирует fallback
  своего `urgency[]` значения, включая unknown. Active/observed означают подтверждённую
  эксплуатацию; partial не означает отсутствие патча. Conflicting patch tags оба
  опускаются с безопасным build diagnostic, exploitation сохраняется.
- Приоритет card/row: exploitation red, patch unavailable yellow, patch available green,
  иначе neutral. Green означает только наличие патча. Совместимые факты показаны вместе;
  пустой набор не означает безопасность. Не добавлять статусную статистику или фильтры.
- `audience[]` остаётся free-string списком; reader нормализует только явные aliases.
  Audience, identity, thread links и source provenance независимы от status facts.
- Единственная нормализация audience — `src/audience.ts` (`normalizeAudience`), единственная
  логика фильтра — `src/audience-filter.ts`; браузерный скрипт импортирует их, а не заводит
  свой словарь. Состояние фильтра живёт в URL (`/feed?audience=<id>` для RU,
  `/en/feed?audience=<id>` для EN, повторяющийся ключ,
  OR-совпадение, все четыре ID = лента без фильтра, нераспознанное значение = явное
  invalid-состояние со сбросом). Фильтрация клиентская, поверх уже отрендеренных строк:
  без backend, без подгрузки, без filtered RSS и audience landing pages. Legacy `all`,
  пустые и неизвестные audience видны только в полной ленте и не получают выдуманной
  принадлежности; `external` хроника в фильтр не входит.
- Website — роль общего crash-safe outbox. Slug, Markdown bytes и logical `pubDate`
  замораживаются до первого сетевого вызова; GitHub write создаёт только отсутствующий
  файл и не перезаписывает его после Telegram delivery. `telegramUrl` остаётся optional
  reserved field.
- Единственная presentation boundary для `links[]` — `src/source-links.ts`: только
  строгие X/Twitter status permalinks получают canonical `x.com` href/label и dedup по
  numeric status ID. Остальные validated URL и label показываются без догадок; frozen
  Markdown при этом не переписывается.
- Одна bounded website-попытка идёт перед парным Telegram send, но bot не ждёт retry,
  workflow, Pages, DNS или HTTP 200. Custom 404 честно покрывает build window: это один
  общий English-only `src/pages/404.astro` (`/404.html`) для всех missing paths, включая
  `/en/incidents/<slug>/`; отдельного `/en/404` и RU/client-side locale fallback нет.
- Live и `--dry-run` одинаково пишут канонический public incident content в
  `sec-web/main`. Runtime mode меняет только парный
  Telegram target (`channel` или `dry_channel`) и не выбирает другой website, staging
  или mode-specific content. PAT, live seed/state, Pages/DNS/settings и deploy — human
  rollout, не agent implementation.

## Пилот Web Push

- Изолированный staging origin, база, VAPID-ключи и тестовые записи. Service worker
  показывает пуш и открывает каноническую страницу своего origin. Кеш оповещений
  и автоматическая рассылка в пилот не входят.
- При staging-сборке ссылки и GUID лент используют staging origin. Обычная сборка
  сохраняет публичные ссылки и legacy GUID. Развёртывание и ручная проверка
  на устройствах — отдельная задача владельца. См. [инструкцию пилота](docs/push-pilot.md).

## Не менять автономно

- Schema/routes/thread/RSS/OG/status UI — только по scoped issue и с fixture/tests,
  затем `npm run check` и `npm run build`.
- `.github/workflows/*`, Pages settings, custom domain и DNS — deployment boundary;
  workflow files правятся только отдельным явно разрешённым issue.
- `sec.21ideas.org` обслуживает HTTPS-зеркало. При переадресации страниц старый
  хост продолжает отдавать RSS и JSON напрямую с HTTP 200. Порядок переключения
  страниц описан в [#592](https://github.com/21ideas-org/sec-watcher-bot/issues/592).
- Existing `src/content/**/*.md` URLs/frontmatter не переписывать массово.
- Donation addresses намеренно публичны; они живут только в `src/consts.ts` и
  показываются только на `/support` и `/en/support`. Не дублировать их в alert content.
- EN incident pages/content/RSS items создаются только из `enIncidents`; RU metadata
  разрешена для chronology, history, locale pairing и расчёта общих `productIds` по полю `product`, без переноса RU prose.
  EN chronology использует общий `pubDate`. Дата RSS зависит от политики импорта выше.
  Reciprocal `hreflang` для incident page возможен только при реальной паре.

## Rendering invariants

- Английская главная имеет canonical `/`; `/en/` отдаёт ту же полную страницу
  и исключён из sitemap. Русская главная доступна по `/ru/`. Главные определяются
  отдельно от префиксов глубоких страниц и URL подписок. Ссылки каналов в общих
  и продуктовых RSS ведут на главную своего языка, ссылки и GUID записей
  сохраняют отдельный контракт.

- Missing/unknown status не создаёт публичных claims; без известных фактов card neutral.
  Audience отображается независимо по собственному контракту.
- OG — одна статичная карточка на локаль: `public/og/ru.png` и `public/og/en.png`,
  растеризованные `npm run og` из `scripts/og/<locale>.svg`. Status её не выбирает; legacy
  `critical/unpatched/patched/default.png` остаются только ради старых превью. Не добавлять
  per-incident generation в deploy critical path.
- Dates форматируются в UTC, независимо от timezone builder.
- Command-line flags в prose не переносятся по внутреннему hyphen (`keepFlags`).
- Link preview/third-party assets не добавляются в critical alert path.

## Команды

| Команда | Назначение |
| --- | --- |
| `npm test` | isolated behavioral harness: во временном site tree проверяет pinned exact producer fixture против schema, routes, counters, threads и RSS, включая cleanup после успеха и ошибки; без сети и соседнего checkout |
| `npm run check` | Astro/TypeScript validation; обязательно для PR |
| `npm run build` | production build; обязательно для PR |
| `npm run dev` | локальный development server |
| `npm run og` | ручная пересборка static OG assets |

Не запускать deploy и не менять repository settings из coding session. Commit/PR —
короткие, без AI attribution и `Co-Authored-By`.

## Visual system

- Use the sole maintainer’s first-person singular or a neutral project description in
  site copy. Preserve incident reports, quotations and third-party attribution.
- Keep decorative arrows out of links and buttons. Use local inline Tabler SVGs for
  new icons and retain the MIT notice in `docs/licenses/tabler-icons.txt`.

- Dark tokens — base; light theme overrides tokens. Explicit choice sets `data-theme`,
  otherwise use `prefers-color-scheme`.
- Background is a fixed time scale; spacing follows `--step`. Do not replace it with a
  scrolling decorative grid.
- `.panel` is opaque with a hard shadow. List rows use translucent fill, not separator
  rules over the grid.
- Status colors encode only supported publication facts; links use a separate signal color. Card accent
  is an inset `::before`, not `border-left`.
- JetBrains Mono is for instrument UI; IBM Plex Sans is for prose. Fonts stay local in
  `public/fonts`.
- Keep three size tiers (11px service text, 15px navigation, 18px section headings) and
  one `.sec-h` treatment for peer section headings.
