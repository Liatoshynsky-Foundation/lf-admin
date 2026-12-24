import { createDocNode } from '~/__mocks__/utils';
import type { LocalizedJSON } from '~/types/common';
import type { HomeBlocksMap, HomeGalleryPhoto } from '~/types/store/pages/home';

export const createLocalizedDoc = (uk: string, en = `${uk} EN`): LocalizedJSON => ({
  uk: createDocNode(uk),
  en: createDocNode(en)
});

const createPhoto = (id: string): HomeGalleryPhoto => ({
  id,
  src: `/${id}.png`,
  alt: { uk: 'Фото', en: 'Photo' },
  crop: null,
  caption: createLocalizedDoc(`Підпис ${id}`)
});

export const createHomeBlocks = (): HomeBlocksMap => ({
  HomeIntro: {
    quoteText: createLocalizedDoc('Цитата'),
    quoteSource: createLocalizedDoc('Борис Лятошинський'),
    text: createLocalizedDoc('Ласкаво просимо'),
    image: { src: '/team.jpg', alt: { uk: 'Команда', en: 'Team' }, crop: null }
  },
  HomeBiography: { shortText: createLocalizedDoc('Коротко'), text: createLocalizedDoc('Життєпис') },
  HomeGallery: { photos: [createPhoto('photo-1'), createPhoto('photo-2')] },
  HomeMusic: { text: createLocalizedDoc('Музика') },
  HomeEvents: { text: createLocalizedDoc('Події') },
  HomeNews: { text: createLocalizedDoc('Новини') },
  HomeArchive: { quoteText: createLocalizedDoc('Тихо'), quoteSource: createLocalizedDoc('Лист') },
  HomePartners: { text: createLocalizedDoc('Партнери') }
});
