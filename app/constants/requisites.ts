import type {
  PaymentDetailsPdfFile,
  PaymentDetailsTab as DomainPaymentDetailsTab
} from '~/domain/entities/PaymentDetails';

export type { JSONContent } from '@tiptap/react';
export type {
  PaymentDetails,
  PaymentDetailsPdfFile
} from '~/domain/entities/PaymentDetails';
export type { UpdatePaymentDetailsInput } from '~/domain/repositories/PaymentDetailsRepository';

export type PaymentDetailsTab = DomainPaymentDetailsTab & {
  pdfFile?: PaymentDetailsPdfFile | null;
};

export interface RequisitesData {
  items: PaymentDetailsTab[];
}

export const PAYMENT_DETAILS_PDF_MAX_SIZE_BYTES = 20 * 1024 * 1024;

export const REQUISITES_MESSAGES = {
  PAGE_TITLE: 'Реквізити',
  BLOCK_TITLE: 'Реквізити',
  SAVE_BUTTON: 'Зберегти',
  ADD_REQUISITES: 'Додати реквізити',
  CONTENT_LABEL: 'Текст реквізитів',
  CONTENT_PLACEHOLDER: 'Введіть текст реквізитів...',
  PDF_SECTION_LABEL: 'PDF файл',
  ADD_FILE_BUTTON: 'Додати файл',
  PDF_UPLOAD_FAILED: 'Не вдалося завантажити PDF файл',
  PDF_SIZE_UNKNOWN: 'Не вдалося визначити розмір PDF файлу',
  EDIT_TITLE_MENU: 'Редагувати назву',
  DELETE_REQUISITE_MENU: 'Видалити реквізит',
  SAVE_SUCCESS: 'Реквізити успішно збережено',
  SAVE_ERROR: 'Не вдалося зберегти реквізити. Спробуйте ще раз.',
  DELETE_CONFIRMATION: 'Видалити цю вкладку реквізитів?',
  DEFAULT_NEW_CURRENCY: 'Без назви',
  DELETE_TAB_TITLE: 'Видалити вкладку',
  DELETE_TAB_DESCRIPTION: (currencyCode: string) =>
    `Ви дійсно бажаєте видалити вкладку ${currencyCode} та всі пов'язані реквізити?`,
  DELETE_TAB_CONFIRM: 'Видалити',
  DELETE_TAB_CANCEL: 'Скасувати',
  LAST_TAB_TOOLTIP: 'Секція повинна містити щонайменше одну вкладку з реквізитами'
} as const;

export const REQUISITES_LOADING = {
  title: 'Завантаження реквізитів',
  description: 'Зачекайте, поки завершиться запит.'
};

export const REQUISITES_ERROR = {
  title: 'Не вдалося завантажити реквізити',
  description: 'Перезавантажте сторінку та спробуйте ще раз.',
  retryLabel: 'Спробувати ще раз'
};

export const REQUISITES_EMPTY = {
  title: 'Реквізити відсутні',
  description: 'Не знайдено жодної валютної вкладки.'
};
