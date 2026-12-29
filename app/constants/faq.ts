export const FAQ_MAX_ITEMS = 100;
export const FAQ_QUESTION_MAX_LENGTH = 300;
export const FAQ_ANSWER_MAX_LENGTH = 2000;

export const FAQ_VALIDATION_MESSAGES = {
  itemsLimit: `Можна додати не більше ${FAQ_MAX_ITEMS} запитань`,
  questionTooLong: `Запитання не може перевищувати ${FAQ_QUESTION_MAX_LENGTH} символів`,
  answerTooLong: `Відповідь не може перевищувати ${FAQ_ANSWER_MAX_LENGTH} символів`,
  answerInvalid: 'Некоректний формат відповіді'
} as const;

export type FaqLocale = 'uk' | 'en';

export const FAQ_PAGE_TITLE = 'Часті запитання';
export const FAQ_SAVE_BUTTON_LABEL = 'Зберегти зміни';
export const FAQ_SAVING_BUTTON_LABEL = 'Збереження…';
export const FAQ_ADD_BUTTON_LABEL = 'Додати запитання';
export const FAQ_ITEMS_LIMIT_MESSAGE = `Можна додати не більше ${FAQ_MAX_ITEMS} запитань. Щоб додати нове, видаліть одне з наявних.`;
export const FAQ_SAVE_SUCCESS = 'Зміни збережено.';
export const FAQ_SAVE_ERROR = 'Не вдалося зберегти зміни. Спробуйте ще раз.';

export const FAQ_BLOCK_DESCRIPTION =
  'Запис відображається на сайті, коли заповнені запитання й відповідь відповідною мовою.';

export const getFaqRecordTitle = (index: number) => `Запитання ${index + 1}`;

export const getFaqDeleteLabel = (index: number) => `Видалити запитання ${index + 1}`;

export const FAQ_LOADING = {
  title: 'Завантаження запитань',
  description: 'Зачекайте, поки завершиться запит.'
} as const;

export const FAQ_ERROR = {
  title: 'Помилка завантаження запитань',
  description: 'Не вдалося завантажити запитання. Оновіть сторінку, щоб спробувати ще раз.',
  retryLabel: 'Спробувати ще раз'
} as const;

export const FAQ_LANGUAGE_GROUPS: ReadonlyArray<{
  locale: FaqLocale;
  title: string;
  questionLabel: string;
  questionPlaceholder: string;
  answerLabel: string;
}> = [
  {
    locale: 'uk',
    title: 'Українська',
    questionLabel: 'Запитання (українською)',
    questionPlaceholder: 'Введіть запитання українською',
    answerLabel: 'Відповідь (українською)'
  },
  {
    locale: 'en',
    title: 'Англійська',
    questionLabel: 'Запитання (англійською)',
    questionPlaceholder: 'Введіть запитання англійською',
    answerLabel: 'Відповідь (англійською)'
  }
];
