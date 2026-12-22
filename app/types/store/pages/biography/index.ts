import type { JSONContent } from '@tiptap/react';

import type { CropResult } from '~/types/common';

export const BIOGRAPHY_ITEM_TYPE = {
  CHRONOLOGY_LIST: 'chronologyList',
  EXCERPT: 'excerptBlockItem',
  ONLY_IMAGE: 'OnlyImageBlock',
  FULL_WIDTH_IMAGE: 'fullWidthImage'
} as const;

export type LocalizedText = Record<'uk' | 'en', string>;
export type LocalizedRichText = Record<'uk' | 'en', JSONContent | string>;

export interface BiographyImage {
  src: string;
  alt: LocalizedRichText;
  caption: LocalizedRichText | null;
  crop?: CropResult | null;
  size?: string;
  rectangleTopLeftCorner?: boolean;
}

export interface ChronologyListItem {
  description: Record<'uk' | 'en', JSONContent>;
}

export interface ChronologyListSection {
  id: string;
  type: typeof BIOGRAPHY_ITEM_TYPE.CHRONOLOGY_LIST;
  listItems: ChronologyListItem[];
  additionalImage?: BiographyImage;
}

export interface ExcerptSection {
  id: string;
  type: typeof BIOGRAPHY_ITEM_TYPE.EXCERPT;
  quote: { text: LocalizedText; source: LocalizedText };
}

export interface OnlyImageSection {
  id: string;
  type: typeof BIOGRAPHY_ITEM_TYPE.ONLY_IMAGE;
  mainImage: BiographyImage;
  additionalImage?: BiographyImage;
}

export interface FullWidthImageSection {
  id: string;
  type: typeof BIOGRAPHY_ITEM_TYPE.FULL_WIDTH_IMAGE;
  image: BiographyImage;
}

export type BiographyItem = ChronologyListSection | ExcerptSection | OnlyImageSection | FullWidthImageSection;

export interface BiographyYear {
  id: string;
  yearTitle: string | null;
  items: BiographyItem[];
}

export interface BiographyHeroImage {
  src: string;
  alt: LocalizedText;
  caption: { mainText: LocalizedText; yearText: LocalizedText };
  crop?: CropResult | null;
}

export interface BiographyHero {
  title?: LocalizedText;
  image: BiographyHeroImage;
  quote: { text: LocalizedText; source: LocalizedText };
  biographyText: Record<'uk' | 'en', JSONContent>;
  noteText: LocalizedText;
}

export interface BiographyBlocksMap {
  heroSection: BiographyHero;
  biographyContent: BiographyYear[];
}
