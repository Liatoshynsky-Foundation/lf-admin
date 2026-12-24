import { BLOCK_IDS } from '~/constants/pageBlocks';
import type { HomeBlocksMap } from '~/types/store/pages/home';

export type HomeBlockId = keyof HomeBlocksMap;
export type HomeTextFieldName = 'text' | 'shortText' | 'quoteText' | 'quoteSource';

export interface HomeTextFieldConfig {
  name: HomeTextFieldName;
  title: string;
  required: boolean;
}

export interface HomeSectionConfig {
  blockId: HomeBlockId;
  title: string;
  fields: HomeTextFieldConfig[];
  hasImage?: boolean;
  hasPhotos?: boolean;
}

const MAIN_TEXT: HomeTextFieldConfig = { name: 'text', title: 'Основний текст', required: true };

const QUOTE_FIELDS: HomeTextFieldConfig[] = [
  { name: 'quoteText', title: 'Текст цитати', required: true },
  { name: 'quoteSource', title: 'Підпис до цитати', required: false }
];

export const HOME_PAGE_SECTIONS: HomeSectionConfig[] = [
  {
    blockId: BLOCK_IDS.HOME_INTRO,
    title: 'Початок сторінки',
    fields: [...QUOTE_FIELDS, { ...MAIN_TEXT, title: 'Вітальний текст' }],
    hasImage: true
  },
  {
    blockId: BLOCK_IDS.HOME_BIOGRAPHY,
    title: 'Хто він, Борис Лятошинський?',
    fields: [{ name: 'shortText', title: 'Короткий текст біля заголовка', required: true }, MAIN_TEXT]
  },
  { blockId: BLOCK_IDS.HOME_GALLERY, title: 'Карусель фотографій', fields: [], hasPhotos: true },
  { blockId: BLOCK_IDS.HOME_MUSIC, title: 'Музика Лятошинського', fields: [MAIN_TEXT] },
  { blockId: BLOCK_IDS.HOME_EVENTS, title: 'Події та заходи', fields: [MAIN_TEXT] },
  { blockId: BLOCK_IDS.HOME_NEWS, title: 'Новини Фундації', fields: [MAIN_TEXT] },
  { blockId: BLOCK_IDS.HOME_ARCHIVE, title: 'Архів Лятошинського', fields: QUOTE_FIELDS },
  { blockId: BLOCK_IDS.HOME_PARTNERS, title: 'Наші партнери', fields: [MAIN_TEXT] }
];
