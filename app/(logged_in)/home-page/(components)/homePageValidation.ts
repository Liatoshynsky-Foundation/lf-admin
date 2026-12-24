import { HOME_PAGE_SECTIONS, type HomeSectionConfig, type HomeTextFieldName } from './homePageSections';
import { resolveLocalizedText } from '~/lib/utils/prose';
import type { LocalizedJSON } from '~/types/common';
import type { HomeBlocksMap, HomeGalleryPhoto, HomeImage } from '~/types/store/pages/home';

export type HomeBlockData = Partial<Record<HomeTextFieldName, LocalizedJSON>> & {
  image?: HomeImage;
  photos?: HomeGalleryPhoto[];
};

export const TEXT_REQUIRED_MESSAGE = 'Заповніть текст українською та англійською мовами';
export const IMAGE_REQUIRED_MESSAGE = 'Додайте зображення';

export const isTextMissing = (value?: LocalizedJSON) =>
  !resolveLocalizedText(value?.uk).trim() || !resolveLocalizedText(value?.en).trim();

export const isImageMissing = (image?: HomeImage) => !image?.src?.trim();

const isSectionInvalid = ({ fields, hasImage, hasPhotos }: HomeSectionConfig, block: HomeBlockData = {}) =>
  fields.some(({ name, required }) => required && isTextMissing(block[name])) ||
  Boolean(hasImage && isImageMissing(block.image)) ||
  Boolean(hasPhotos && (!block.photos?.length || block.photos.some(isImageMissing)));

export const hasHomePageErrors = (blocks: Partial<HomeBlocksMap>) =>
  HOME_PAGE_SECTIONS.some((section) => isSectionInvalid(section, blocks[section.blockId]));
