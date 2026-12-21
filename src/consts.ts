// Единственное место, где живут несекретные постоянные сайта.

export const SITE_NAME = 'Tower 21';
export const SITE_DESCRIPTION = 'Критические оповещения экосистемы Биткоина';
export const SITE_URL = 'https://tower21.org';
export const HOME_PATH = { en: '/', ru: '/ru/' } as const;

export const TELEGRAM_URL = 'https://t.me/bitcoin21sec';
export const EN_TELEGRAM_URL = 'https://t.me/bitcoin_watch';
export const SITE_REPOSITORY_URL = 'https://github.com/21ideas-org/sec-web';
export const NOSTR_URL = 'https://njump.me/npub1wjjg5mhurz8gpl9vsadll4p2wgyvvdstq24uz7apnnfuz4tj9gjsf230v6';

// Поддержка. Реквизиты живут ТОЛЬКО здесь и показываются ТОЛЬКО на страницах поддержки.
// В оповещении стоит ссылка на страницу, а не адрес: пост вида «🚨 срочно
// обновитесь» с платёжным реквизитом рядом — структурно тот же паттерн, от
// которого канал защищает, и подмену адреса в таком посте читатель не заметит.
export const SUPPORT_ONCHAIN = 'bc1q805dq3u6t76nd5av3jdln0vy6zxt4y5djem4s5';
export const SUPPORT_LN_ADDRESS = 'tony_lightning@coinos.io';
