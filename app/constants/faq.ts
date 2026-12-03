export const FAQ_MAX_ITEMS = 100;
export const FAQ_QUESTION_MAX_LENGTH = 150;
export const FAQ_ANSWER_MAX_LENGTH = 500;

export const FAQ_VALIDATION_MESSAGES = {
  itemsLimit: `Можна додати не більше ${FAQ_MAX_ITEMS} запитань`,
  questionTooLong: `Запитання не може перевищувати ${FAQ_QUESTION_MAX_LENGTH} символів`,
  answerTooLong: `Відповідь не може перевищувати ${FAQ_ANSWER_MAX_LENGTH} символів`,
  answerInvalid: 'Некоректний формат відповіді'
} as const;
