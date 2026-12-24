import { createHomeBlocks, createLocalizedDoc } from './homePage.fixtures';
import { hasHomePageErrors } from './homePageValidation';
import type { HomeBlocksMap } from '~/types/store/pages/home';

const withChanges = (change: (blocks: HomeBlocksMap) => void) => {
  const blocks = createHomeBlocks();
  change(blocks);
  return blocks;
};

describe('hasHomePageErrors', () => {
  it('accepts a filled page', () => {
    expect(hasHomePageErrors(createHomeBlocks())).toBe(false);
  });

  it('allows empty captions', () => {
    const blocks = withChanges(({ HomeIntro, HomeGallery }) => {
      HomeIntro.quoteSource = createLocalizedDoc('', '');
      HomeGallery.photos[0].caption = createLocalizedDoc('', '');
    });

    expect(hasHomePageErrors(blocks)).toBe(false);
  });

  it.each<[string, (blocks: HomeBlocksMap) => void]>([
    ['the Ukrainian text is empty', ({ HomeMusic }) => (HomeMusic.text = createLocalizedDoc(' ', 'Music'))],
    ['the English text is empty', ({ HomeNews }) => (HomeNews.text = createLocalizedDoc('Новини', ''))],
    ['the archive quote is empty', ({ HomeArchive }) => (HomeArchive.quoteText = createLocalizedDoc('', ''))],
    ['the welcome photo is missing', ({ HomeIntro }) => (HomeIntro.image.src = '')],
    ['a carousel photo is missing', ({ HomeGallery }) => (HomeGallery.photos[1].src = '')],
    ['the carousel has no photos', ({ HomeGallery }) => (HomeGallery.photos = [])]
  ])('returns an error when %s', (_, change) => {
    expect(hasHomePageErrors(withChanges(change))).toBe(true);
  });

  it('returns an error when the carousel block is missing', () => {
    expect(hasHomePageErrors({ ...createHomeBlocks(), HomeGallery: undefined })).toBe(true);
  });
});
