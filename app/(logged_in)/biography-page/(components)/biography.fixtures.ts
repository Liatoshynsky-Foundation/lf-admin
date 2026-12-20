import { createDocNode } from '~/__mocks__/utils';
import { BIOGRAPHY_ITEM_TYPE, type BiographyHero, type BiographyImage, type BiographyYear } from '~/types/store/pages/biography';

export const createBiographyImage = (src: string, overrides: Partial<BiographyImage> = {}): BiographyImage => ({
  src,
  alt: { uk: `alt ${src}`, en: `alt ${src}` },
  caption: { uk: createDocNode(`caption uk ${src}`), en: createDocNode(`caption en ${src}`) },
  size: 'smallHorizontal',
  ...overrides
});

export const createBiographySections = (): BiographyYear[] => [
  {
    id: 'year-1900',
    yearTitle: '1900-1910',
    items: [
      {
        id: 'chronology-1',
        type: BIOGRAPHY_ITEM_TYPE.CHRONOLOGY_LIST,
        listItems: [{ description: { uk: createDocNode('Хронологія'), en: createDocNode('Chronology') } }],
        additionalImage: createBiographyImage('/chronology.jpg')
      },
      {
        id: 'excerpt-1',
        type: BIOGRAPHY_ITEM_TYPE.EXCERPT,
        quote: { text: { uk: 'Цитата', en: 'Quote' }, source: { uk: 'Джерело', en: 'Source' } }
      }
    ]
  },
  {
    id: 'year-1910',
    yearTitle: '1910',
    items: [
      {
        id: 'images-1',
        type: BIOGRAPHY_ITEM_TYPE.ONLY_IMAGE,
        mainImage: createBiographyImage('/main.jpg', { rectangleTopLeftCorner: true }),
        additionalImage: createBiographyImage('/additional.jpg')
      },
      { id: 'full-1', type: BIOGRAPHY_ITEM_TYPE.FULL_WIDTH_IMAGE, image: createBiographyImage('/full.jpg') }
    ]
  }
];

export const createBiographyHero = (): BiographyHero => ({
  title: { uk: 'Життєпис', en: 'Biography' },
  image: {
    src: '/hero.jpg',
    alt: { uk: 'Фото', en: 'Photo' },
    caption: { mainText: { uk: 'З котами', en: 'With cats' }, yearText: { uk: '1960-ті', en: '1960s' } }
  },
  quote: { text: { uk: 'Цитата', en: 'Quote' }, source: { uk: 'З листа', en: 'From a letter' } },
  biographyText: { uk: createDocNode('Текст'), en: createDocNode('Text') },
  noteText: { uk: 'Примітка', en: 'Note' }
});
