import { createBiographyHero, createBiographySections } from './biography.fixtures';
import { fieldErrorKey, getBiographyErrors, HERO_ERROR_PREFIX, heroTitleErrorKey, yearErrorKey } from './biographyValidation';
import type { ExcerptSection, OnlyImageSection } from '~/types/store/pages/biography';

describe('getBiographyErrors', () => {
  it('returns no errors for filled sections and hero', () => {
    expect(getBiographyErrors(createBiographySections(), 'uk', createBiographyHero()).size).toBe(0);
  });

  it('returns an error for an empty year label', () => {
    const sections = createBiographySections();
    sections[0].yearTitle = '   ';

    expect(getBiographyErrors(sections, 'uk')).toEqual(new Set([yearErrorKey(0)]));
  });

  it('checks the quote text only for the current locale', () => {
    const sections = createBiographySections();
    (sections[0].items[1] as ExcerptSection).quote.text.en = '';

    expect(getBiographyErrors(sections, 'uk').size).toBe(0);
    expect(getBiographyErrors(sections, 'en')).toEqual(new Set([fieldErrorKey('0-1', 'quote')]));
  });

  it('returns errors for photos without a file', () => {
    const sections = createBiographySections();
    (sections[1].items[0] as OnlyImageSection).mainImage.src = '';
    (sections[1].items[0] as OnlyImageSection).additionalImage = undefined;

    expect(getBiographyErrors(sections, 'uk')).toEqual(new Set([fieldErrorKey('1-0', 'mainImage')]));
  });

  it('returns errors for the hero photo and quote', () => {
    const hero = createBiographyHero();
    hero.image.src = '';
    hero.quote.text.uk = '';

    expect(getBiographyErrors([], 'uk', hero)).toEqual(
      new Set([fieldErrorKey(HERO_ERROR_PREFIX, 'image'), fieldErrorKey(HERO_ERROR_PREFIX, 'quote')])
    );
  });

  it('requires the hero title in both languages', () => {
    const hero = createBiographyHero();
    hero.title = { uk: 'Життєпис', en: ' ' };

    expect(getBiographyErrors([], 'uk', hero)).toEqual(new Set([heroTitleErrorKey('en')]));
  });

  it('flags both title languages when the hero has no title', () => {
    const { title: _title, ...hero } = createBiographyHero();

    expect(getBiographyErrors([], 'uk', hero)).toEqual(new Set([heroTitleErrorKey('uk'), heroTitleErrorKey('en')]));
  });
});
