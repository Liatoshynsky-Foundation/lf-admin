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

export type PartnerLocale = 'uk' | 'en';

export const PARTNERS_PAGE_TITLE = 'Партнери';
export const PARTNERS_SAVE_BUTTON_LABEL = 'Зберегти зміни';
export const PARTNERS_SAVING_BUTTON_LABEL = 'Збереження…';
export const PARTNERS_SAVE_SUCCESS = 'Зміни збережено.';
export const PARTNERS_SAVE_ERROR = 'Не вдалося зберегти зміни. Спробуйте ще раз.';

export const PARTNERS_EMPTY_MESSAGE = 'Партнерів ще немає.';

export const getPartnerRecordTitle = (index: number) => `Партнер ${index + 1}`;

export const PARTNERS_LOADING = {
  title: 'Завантаження партнерів',
  description: 'Зачекайте, поки завершиться запит.'
} as const;

export const PARTNERS_ERROR = {
  title: 'Помилка завантаження партнерів',
  description: 'Не вдалося завантажити інформацію про партнерів. Оновіть сторінку, щоб спробувати ще раз.'
} as const;

export const PARTNER_FIELDS = {
  logo: { label: 'Логотип', placeholder: 'Оберіть або завантажте логотип' },
  url: { label: 'Посилання', placeholder: 'Наприклад: https://example.org' }
} as const;

export const PARTNER_ALT_FIELDS: ReadonlyArray<{ locale: PartnerLocale; label: string; placeholder: string }> = [
  { locale: 'uk', label: 'Опис зображення (українською)', placeholder: 'Опишіть зображення українською' },
  { locale: 'en', label: 'Опис зображення (англійською)', placeholder: 'Опишіть зображення англійською' }
];

export const PARTNER_FIELD_MESSAGES = {
  altReminder: {
    uk: 'Додайте опис зображення українською.',
    en: 'Додайте опис зображення англійською.'
  },
  logoUnavailable: 'Зображення більше не доступне в медіабібліотеці. Оберіть інше зображення.',
  urlTooLong: `Посилання не може перевищувати ${PARTNER_URL_MAX_LENGTH} символів.`,
  urlInvalid: 'Введіть коректне посилання, наприклад https://example.org.'
} satisfies {
  altReminder: Record<PartnerLocale, string>;
  logoUnavailable: string;
  urlTooLong: string;
  urlInvalid: string;
};

export const PARTNER_LOGO_BUTTONS = {
  select: 'Обрати логотип',
  change: 'Змінити логотип'
} as const;
