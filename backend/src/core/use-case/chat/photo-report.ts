import type { Certificate } from '@/core/entity/certificate.entity';
export function photoReport(vine: Certificate) {
  const retry = vine.retryAt
    ? ' Повторная отправка запланирована на ' +
      vine.retryAt.toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }) +
      ' (Москва).'
    : '';
  return [
    vine.photo,
    'В кабинете: ' + vine.cabinet + '.',
    'В Telegram: ' + vine.telegram + '.',
    retry,
  ]
    .join(' ')
    .trim();
}
