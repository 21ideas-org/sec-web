/**
 * Даты страниц — В UTC, а не в зоне машины сборки.
 *
 * ⚠️ Без `timeZone` формат берёт зону сборщика, и одна и та же дата уезжает разной:
 * пост 2026-08-28T20:01Z на машине разработчика (UTC+4) рендерится как «29.08», а в
 * деплое (GitHub Actions, UTC) — как «28.08». Для канала, где дата инцидента стоит и
 * в постоянном адресе (`<продукт>-<ГГГГ-ММ-ДД>-<короткое>`), это значит, что адрес и
 * страница расходятся на сутки в зависимости от того, кто нажал сборку.
 *
 * ⚠️ Именно UTC, а не зона аудитории. В согласованном delivery target `pubDate` —
 * frozen logical publication time, известное до GitHub и Telegram; та же UTC-дата
 * входит в неизменяемый slug.
 */
const UTC = { timeZone: 'UTC' } as const;
/** 29.08.2026 — лента и карточки. */
export const dateShort = (d: Date) =>
  d.toLocaleDateString('ru-RU', { ...UTC, day: '2-digit', month: '2-digit', year: 'numeric' });
/** 29.08 — оглавление треда, где год у всех один. */
export const dateDay = (d: Date) =>
  d.toLocaleDateString('ru-RU', { ...UTC, day: '2-digit', month: '2-digit' });
/** 29 августа 2026 — шапка страницы инцидента. ru-RU дописывает « г.»; в шапке
 *  оповещения это шум. */
export const dateLong = (d: Date) =>
  d
    .toLocaleDateString('ru-RU', { ...UTC, day: 'numeric', month: 'long', year: 'numeric' })
    .replace(/\s*г\.$/, '');
export const dateDayEn = (d: Date) =>
  d.toLocaleDateString('en-GB', { ...UTC, day: '2-digit', month: 'short' });
export const dateShortEn = (d: Date) =>
  d.toLocaleDateString('en-GB', { ...UTC, day: '2-digit', month: 'short', year: 'numeric' });
export const dateLongEn = (d: Date) =>
  d.toLocaleDateString('en-GB', { ...UTC, day: 'numeric', month: 'long', year: 'numeric' });
