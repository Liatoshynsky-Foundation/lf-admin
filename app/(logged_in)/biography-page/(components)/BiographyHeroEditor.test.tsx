import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import { createBiographyHero } from './biography.fixtures';
import { BiographyHeroEditor } from './BiographyHeroEditor';
import { fieldErrorKey, HERO_ERROR_PREFIX } from './biographyValidation';
import { createDocNode } from '~/__mocks__/utils';
import type { BiographyHero } from '~/types/store/pages/biography';

jest.mock('~/shared/components/design-system/text-field/TextField', () => ({
  CustomTextField: jest.requireActual('./biography.test-utils').MockTextField
}));

jest.mock('./BiographyImageField', () => ({
  BiographyImageField: jest.requireActual('./biography.test-utils').MockImageField
}));

jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: ({ title, children }: { title: string; children: ReactNode }) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  )
}));

const renderHero = (hero: BiographyHero = createBiographyHero(), errors = new Set<string>()) => {
  const onChange = jest.fn();
  render(<BiographyHeroEditor hero={hero} locale="en" errors={errors} onChange={onChange} />);
  return onChange;
};

const typeInto = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('BiographyHeroEditor', () => {
  it('shows the hero fields for the current locale', () => {
    renderHero();

    expect(screen.getByRole('heading', { name: 'Початок сторінки' })).toBeInTheDocument();
    expect(screen.getByLabelText('Текст цитати')).toHaveValue('Quote');
    expect(screen.getByLabelText('Роки під фото')).toHaveValue('1960s');
    expect(screen.getByText('Головне фото: /hero.jpg')).toBeInTheDocument();
  });

  it.each([
    ['Заголовок', { title: { uk: 'Життєпис', en: 'New' } }],
    ['Текст цитати', { quote: { ...createBiographyHero().quote, text: { uk: 'Цитата', en: 'New' } } }],
    ['Підпис до цитати', { quote: { ...createBiographyHero().quote, source: { uk: 'З листа', en: 'New' } } }],
    ['Примітка про джерела', { noteText: { uk: 'Примітка', en: 'New' } }]
  ])('updates the %s field', (label, changes) => {
    const onChange = renderHero();

    typeInto(label, 'New');

    expect(onChange).toHaveBeenCalledWith({ ...createBiographyHero(), ...changes });
  });
  
  it('explains what the site shows when the title is empty', () => {
    renderHero();

    expect(
      screen.getByText('Якщо поле порожнє, на сайті показується «Життєпис» («Biography» англійською)')
    ).toBeInTheDocument();
  });

  it('updates the photo caption and years', () => {
    const onChange = renderHero();
    const { image } = createBiographyHero();

    typeInto('Підпис до фото', 'New caption');
    typeInto('Роки під фото', '1960');

    expect(onChange).toHaveBeenNthCalledWith(1, expect.objectContaining({
      image: { ...image, caption: { ...image.caption, mainText: { uk: 'З котами', en: 'New caption' } } }
    }));
    expect(onChange).toHaveBeenNthCalledWith(2, expect.objectContaining({
      image: { ...image, caption: { ...image.caption, yearText: { uk: '1960-ті', en: '1960' } } }
    }));
  });

  it('replaces the photo and updates the composer text', () => {
    const onChange = renderHero();

    fireEvent.click(screen.getByText('Головне фото: /hero.jpg'));
    fireEvent.click(screen.getByText('Текст про композитора'));

    expect(onChange).toHaveBeenNthCalledWith(1, expect.objectContaining({ image: expect.objectContaining({ src: '/replaced.jpg' }) }));
    expect(onChange).toHaveBeenNthCalledWith(2, expect.objectContaining({
      biographyText: { uk: createDocNode('Текст'), en: createDocNode('Новий текст') }
    }));
  });

  it('fills missing optional fields when they are edited', () => {
    const { title: _title, ...heroWithoutTitle } = createBiographyHero();
    const onChange = renderHero(heroWithoutTitle);

    typeInto('Заголовок', 'Biography');

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ title: { uk: '', en: 'Biography' } }));
  });

  it('shows an error for an empty quote', () => {
    renderHero(createBiographyHero(), new Set([fieldErrorKey(HERO_ERROR_PREFIX, 'quote')]));

    expect(screen.getByText('Текст цитати не може бути порожнім')).toBeInTheDocument();
  });
});
