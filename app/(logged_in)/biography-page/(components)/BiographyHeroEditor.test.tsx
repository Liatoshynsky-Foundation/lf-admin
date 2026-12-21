import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createBiographyHero } from './biography.fixtures';
import { BiographyHeroEditor } from './BiographyHeroEditor';
import { fieldErrorKey, HERO_ERROR_PREFIX, heroTitleErrorKey } from './biographyValidation';
import { createDocNode } from '~/__mocks__/utils';
import type { BiographyHero } from '~/types/store/pages/biography';

jest.mock('~/shared/components/design-system/text-field/TextField', () => ({
  CustomTextField: jest.requireActual('./biography.test-utils').MockTextField
}));

jest.mock('./BiographyImageField', () => ({
  ...jest.requireActual('./BiographyImageField'),
  BiographyImageField: jest.requireActual('./biography.test-utils').MockImageField
}));

jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: jest.requireActual('./biography.test-utils').MockCollapsibleBlock
}));

const renderHero = (hero: BiographyHero = createBiographyHero(), errors = new Set<string>(), locale: 'uk' | 'en' = 'en') => {
  const onChange = jest.fn();
  render(<BiographyHeroEditor hero={hero} locale={locale} errors={errors} onChange={onChange} />);
  return { onChange, user: userEvent.setup() };
};

describe('BiographyHeroEditor', () => {
  it('shows the hero fields for the current locale', () => {
    renderHero();

    expect(screen.getByRole('region', { name: 'Початок сторінки' })).toBeInTheDocument();
    expect(screen.getByLabelText('Текст цитати')).toHaveValue('Quote');
    expect(screen.getByLabelText('Роки під фото')).toHaveValue('1960s');
    expect(screen.getByRole('button', { name: 'Головне фото: /hero.jpg' })).toBeInTheDocument();
  });

  it.each([
    ['Заголовок', { title: { uk: 'Життєпис', en: 'Biography!' } }],
    ['Текст цитати', { quote: { ...createBiographyHero().quote, text: { uk: 'Цитата', en: 'Quote!' } } }],
    ['Підпис до цитати', { quote: { ...createBiographyHero().quote, source: { uk: 'З листа', en: 'From a letter!' } } }],
    ['Примітка про джерела', { noteText: { uk: 'Примітка', en: 'Note!' } }]
  ])('updates the %s field', async (label, changes) => {
    const { onChange, user } = renderHero();

    await user.type(screen.getByLabelText(label), '!');

    expect(onChange).toHaveBeenCalledWith({ ...createBiographyHero(), ...changes });
  });

  it('updates the photo caption and years', async () => {
    const { onChange, user } = renderHero();
    const { image } = createBiographyHero();

    await user.type(screen.getByLabelText('Підпис до фото'), '!');
    await user.type(screen.getByLabelText('Роки під фото'), '!');

    expect(onChange).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        image: { ...image, caption: { ...image.caption, mainText: { uk: 'З котами', en: 'With cats!' } } }
      })
    );
    expect(onChange).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        image: { ...image, caption: { ...image.caption, yearText: { uk: '1960-ті', en: '1960s!' } } }
      })
    );
  });

  it('replaces the photo and updates the composer text', async () => {
    const { onChange, user } = renderHero();

    await user.click(screen.getByRole('button', { name: 'Головне фото: /hero.jpg' }));
    await user.click(screen.getByRole('button', { name: 'Текст про композитора' }));

    expect(onChange).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ image: expect.objectContaining({ src: '/replaced.jpg' }) })
    );
    expect(onChange).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ biographyText: { uk: createDocNode('Текст'), en: createDocNode('Новий текст') } })
    );
  });

  it('shows the default title when the page has no saved title', () => {
    const { title: _title, ...heroWithoutTitle } = createBiographyHero();
    renderHero(heroWithoutTitle, new Set(), 'uk');

    expect(screen.getByLabelText('Заголовок')).toHaveValue('Життєпис');
  });

  it('keeps the other language title when the title is edited for the first time', async () => {
    const { title: _title, ...heroWithoutTitle } = createBiographyHero();
    const { onChange, user } = renderHero(heroWithoutTitle);

    await user.type(screen.getByLabelText('Заголовок'), '!');

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ title: { uk: 'Життєпис', en: 'Biography!' } }));
  });

  it.each([
    ['en', 'Заголовок не може бути порожнім'],
    ['uk', 'Заповніть заголовок і в англійській версії']
  ] as const)('shows a title error when the English title is empty and the locale is %s', (locale, message) => {
    renderHero(createBiographyHero(), new Set([heroTitleErrorKey('en')]), locale);

    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('shows errors for an empty quote and a missing photo', () => {
    renderHero(
      createBiographyHero(),
      new Set([fieldErrorKey(HERO_ERROR_PREFIX, 'quote'), fieldErrorKey(HERO_ERROR_PREFIX, 'image')])
    );

    expect(screen.getByText('Текст цитати не може бути порожнім')).toBeInTheDocument();
    expect(screen.getByText('Додайте зображення')).toBeInTheDocument();
  });
});
