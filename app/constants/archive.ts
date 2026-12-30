import { FilterOption } from '~/shared/components/selector/FilterSelect';
import { BaseContentStatuses } from '~/types/enums/common.enums';

export interface PdfEntry {
  name: string | null;
  fileName: string | null;
  url?: string | null;
  mimeType?: string | null;
}

export type ArchiveTabValue = 'all' | 'funds' | 'cases';

export const ARCHIVE_PAGE_TITLE = 'Архів';
export const ARCHIVE_SEARCH_PLACEHOLDER =
  'Пошук за назвою фонду, назвою справи або змістом документів';
export const ARCHIVE_BASE_PATH = '/archive';

export const ARCHIVE_TABS = [
  { value: 'all', label: 'Всі', href: ARCHIVE_BASE_PATH },
  { value: 'funds', label: 'Фонди', href: `${ARCHIVE_BASE_PATH}/funds` },
  { value: 'cases', label: 'Справи', href: `${ARCHIVE_BASE_PATH}/cases` },
];

export const ARCHIVE_STATUSES = [
  BaseContentStatuses.Hidden,
  BaseContentStatuses.Published,
] as const;

export const ARCHIVE_STATUS_FILTER_OPTIONS: ReadonlyArray<FilterOption> = [
  { value: BaseContentStatuses.Hidden, label: 'Приховано' },
  { value: BaseContentStatuses.Published, label: 'Опубліковано' },
];

export const ARCHIVE_CASE_MODAL_LABELS = {
  title: 'Нова справа',
  title_edit: 'Відредагувати справу',
  description: 'Опис',
  caseNumber: 'Справа',
  caseName: 'Назва справи',
  caseDate: 'Дати справи',
  sheets: 'Аркуші',
  caseDescriptions: 'Склад і зміст документів справи',
  file: 'Файл',
  addFile: 'Додати файл',
  invalidPdfError: 'Очікується PDF файл',
  maximumSizeError: 'Файл занадто великий', 
  mustBeNumber: 'Значення має бути числом',
  detailedCaseDescription: 'Детальний опис справи',
  caseDocuments: 'Документи справи',
  cancel: 'Скасувати',
  save: 'Зберегти',
} as const;

export const PDF_MIME_TYPE = 'application/pdf';
export const PDF_FILE_ACCEPT = 'application/pdf,.pdf';

export const INITIAL_PDF_ENTRY: PdfEntry = {
  name: null,
  fileName: null,
};

export const ARCHIVE_FUND_CREATE_PATH = `${ARCHIVE_BASE_PATH}/create`;
export const ARCHIVE_CASE_CREATE_PATH = `${ARCHIVE_BASE_PATH}/case/create`;

export const ARCHIVE_ADD_FUND_LABEL = 'Додати фонд';
export const ARCHIVE_ADD_CASE_LABEL = 'Додати справу';

export const ARCHIVE_LOADING_STATE_TITLE = 'Завантаження архіву';
export const ARCHIVE_LOADING_STATE_DESCRIPTION = 'Зачекайте, поки завершиться запит.';
export const ARCHIVE_ERROR_STATE_TITLE = 'Не вдалося завантажити архів';
export const ARCHIVE_ERROR_STATE_DESCRIPTION = 'Спробуйте оновити сторінку або повторити пізніше.';
export const ARCHIVE_ERROR_STATE_RETRY_LABEL = 'Спробувати ще раз';

export const ARCHIVE_EMPTY_STATE_TITLE = 'Фондів ще немає.';
export const ARCHIVE_EMPTY_STATE_DESCRIPTION =
  'Натисніть «Додати фонд», щоб створити перший.';
export const ARCHIVE_EMPTY_STATE_NO_RESULTS_TITLE = 'Нічого не знайдено';
export const ARCHIVE_EMPTY_STATE_NO_RESULTS_DESCRIPTION = 'Спробуйте змінити параметри пошуку або фільтрів.';
export const ARCHIVE_EMPTY_STATE_NO_STATUS_MATCH_TITLE = 'Немає фондів із вибраним статусом';

export const ARCHIVE_CASES_EMPTY_STATE_TITLE = 'Справ ще немає.';
export const ARCHIVE_CASES_EMPTY_STATE_DESCRIPTION = 'Натисніть «Додати справу», щоб створити першу.';

export const ARCHIVE_FUNDS_TABLE_HEADERS = {
  fund: 'Фонд',
  name: 'Назва фонду',
  descr: 'Описи',
  cases: 'Справи',
  dates: 'Дати утворення',
  status: 'Статус',
} as const;

export const ARCHIVE_ITEMS_PER_PAGE = 8;
