export const PARTNERS_MAX_ITEMS = 100;
export const PARTNER_ALT_MAX_LENGTH = 250;
export const PARTNER_URL_MAX_LENGTH = 500;

export const PARTNERS_VALIDATION_MESSAGES = {
  itemsLimit: `Можна додати не більше ${PARTNERS_MAX_ITEMS} партнерів`,
  altTooLong: `Альтернативний текст не може перевищувати ${PARTNER_ALT_MAX_LENGTH} символів`,
  urlTooLong: `Посилання не може перевищувати ${PARTNER_URL_MAX_LENGTH} символів`,
  urlInvalid: 'Посилання має починатися з http:// або https://',
  logoInvalid: 'Некоректне посилання на логотип'
} as const;
