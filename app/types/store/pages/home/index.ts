import type { CropResult, LocalizedJSON, LocalizedString } from '~/types/common';

export interface HomeImage {
  src: string;
  alt: LocalizedString;
  crop?: CropResult | null;
}

export interface HomeGalleryPhoto extends HomeImage {
  id: string;
  caption: LocalizedJSON;
}

export interface HomeTextBlock {
  text: LocalizedJSON;
}

export interface HomeQuoteBlock {
  quoteText: LocalizedJSON;
  quoteSource: LocalizedJSON;
}

export interface HomeIntroBlock extends HomeTextBlock, HomeQuoteBlock {
  image: HomeImage;
}

export interface HomeBiographyBlock extends HomeTextBlock {
  shortText: LocalizedJSON;
}

export interface HomeGalleryBlock {
  photos: HomeGalleryPhoto[];
}

export interface HomeBlocksMap {
  HomeIntro: HomeIntroBlock;
  HomeBiography: HomeBiographyBlock;
  HomeGallery: HomeGalleryBlock;
  HomeMusic: HomeTextBlock;
  HomeEvents: HomeTextBlock;
  HomeNews: HomeTextBlock;
  HomeArchive: HomeQuoteBlock;
  HomePartners: HomeTextBlock;
}
