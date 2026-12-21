import {
  BIOGRAPHY_ITEM_TYPE,
  type BiographyHero,
  type BiographyImage,
  type BiographyItem,
  type BiographyYear
} from '~/types/store/pages/biography';

type Locale = 'uk' | 'en';

const LOCALES: Locale[] = ['uk', 'en'];

export const HERO_ERROR_PREFIX = 'hero';

export const yearErrorKey = (sectionIndex: number) => `${sectionIndex}:year`;
export const itemErrorPrefix = (sectionIndex: number, itemIndex: number) => `${sectionIndex}-${itemIndex}`;
export const fieldErrorKey = (prefix: string, field: string) => `${prefix}:${field}`;
export const heroTitleErrorKey = (locale: Locale) => fieldErrorKey(HERO_ERROR_PREFIX, `title-${locale}`);

const isBlank = (value?: string | null) => !value?.trim();

const getItemImages = (item: BiographyItem): Array<[string, BiographyImage | undefined]> => {
  switch (item.type) {
  case BIOGRAPHY_ITEM_TYPE.CHRONOLOGY_LIST:
    return [['additionalImage', item.additionalImage]];
  case BIOGRAPHY_ITEM_TYPE.ONLY_IMAGE:
    return [
      ['mainImage', item.mainImage],
      ['additionalImage', item.additionalImage]
    ];
  case BIOGRAPHY_ITEM_TYPE.FULL_WIDTH_IMAGE:
    return [['image', item.image]];
  default:
    return [];
  }
};

const getItemErrors = (item: BiographyItem, prefix: string, locale: Locale): string[] => {
  const errors = getItemImages(item)
    .filter(([, image]) => image && isBlank(image.src))
    .map(([field]) => fieldErrorKey(prefix, field));

  if (item.type === BIOGRAPHY_ITEM_TYPE.EXCERPT && isBlank(item.quote.text[locale])) {
    errors.push(fieldErrorKey(prefix, 'quote'));
  }

  return errors;
};

const getHeroErrors = (hero: BiographyHero | undefined, locale: Locale): string[] => {
  if (!hero) return [];

  const { title } = hero;
  const titleErrors = title ? LOCALES.filter((lang) => isBlank(title[lang])).map(heroTitleErrorKey) : [];

  return [
    ...titleErrors,
    ...(isBlank(hero.image?.src) ? [fieldErrorKey(HERO_ERROR_PREFIX, 'image')] : []),
    ...(isBlank(hero.quote?.text?.[locale]) ? [fieldErrorKey(HERO_ERROR_PREFIX, 'quote')] : [])
  ];
};

export const getBiographyErrors = (
  sections: BiographyYear[],
  locale: Locale,
  hero?: BiographyHero
): Set<string> => {
  const errors = sections.flatMap((section, sectionIndex) => [
    ...(isBlank(section.yearTitle) ? [yearErrorKey(sectionIndex)] : []),
    ...section.items.flatMap((item, itemIndex) => getItemErrors(item, itemErrorPrefix(sectionIndex, itemIndex), locale))
  ]);

  return new Set([...getHeroErrors(hero, locale), ...errors]);
};
