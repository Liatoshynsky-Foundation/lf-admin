import { fireEvent, render, screen } from '@testing-library/react';

import { createBiographySections } from './biography.fixtures';
import { BiographyItemEditor } from './BiographyItemEditor';
import { fieldErrorKey } from './biographyValidation';
import { createDocNode } from '~/__mocks__/utils';
import type { BiographyItem } from '~/types/store/pages/biography';

jest.mock('~/shared/components/design-system/text-field/TextField', () => ({
  CustomTextField: jest.requireActual('./biography.test-utils').MockTextField
}));

jest.mock('./BiographyImageField', () => ({
  BiographyImageField: jest.requireActual('./biography.test-utils').MockImageField
}));

const [firstYear, secondYear] = createBiographySections();
const [chronology, excerpt] = firstYear.items;
const [onlyImages, fullWidth] = secondYear.items;

const renderEditor = (item: BiographyItem, locale: 'uk' | 'en' = 'uk', errors = new Set<string>()) => {
  const onChange = jest.fn();
  render(<BiographyItemEditor item={item} errorPrefix="0-1" locale={locale} errors={errors} onChange={onChange} />);
  return onChange;
};

describe('BiographyItemEditor', () => {
  it('updates the chronology text for the current locale', () => {
    const onChange = renderEditor(chronology, 'en');

    fireEvent.click(screen.getByText('Текст хронології 1'));

    expect(onChange).toHaveBeenCalledWith({
      ...chronology,
      listItems: [{ description: { uk: createDocNode('Хронологія'), en: createDocNode('Новий текст') } }]
    });
  });

  it('replaces the chronology photo in the same place', () => {
    const onChange = renderEditor(chronology);

    fireEvent.click(screen.getByText('Фото зліва: /chronology.jpg'));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ additionalImage: expect.objectContaining({ src: '/replaced.jpg', size: 'smallHorizontal' }) })
    );
  });

  it('updates the quote text and source as plain text', () => {
    const onChange = renderEditor(excerpt);

    fireEvent.change(screen.getByLabelText('Текст цитати'), { target: { value: 'Нова цитата' } });
    fireEvent.change(screen.getByLabelText('Підпис до цитати'), { target: { value: 'Новий підпис' } });

    expect(onChange).toHaveBeenNthCalledWith(1, {
      ...excerpt,
      quote: { text: { uk: 'Нова цитата', en: 'Quote' }, source: { uk: 'Джерело', en: 'Source' } }
    });
    expect(onChange).toHaveBeenNthCalledWith(2, {
      ...excerpt,
      quote: { text: { uk: 'Цитата', en: 'Quote' }, source: { uk: 'Новий підпис', en: 'Source' } }
    });
  });

  it('shows an error for an empty quote text', () => {
    renderEditor(excerpt, 'uk', new Set([fieldErrorKey('0-1', 'quote')]));

    expect(screen.getByText('Текст цитати не може бути порожнім')).toBeInTheDocument();
  });

  it('shows both photos of the photo block and replaces the right one', () => {
    const onChange = renderEditor(onlyImages);

    expect(screen.getByText('Фото зліва: /additional.jpg')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Фото справа: /main.jpg'));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        mainImage: expect.objectContaining({ src: '/replaced.jpg', rectangleTopLeftCorner: true }),
        additionalImage: expect.objectContaining({ src: '/additional.jpg' })
      })
    );
  });

  it('replaces the full width photo', () => {
    const onChange = renderEditor(fullWidth);

    fireEvent.click(screen.getByText('Фото на всю ширину: /full.jpg'));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ image: expect.objectContaining({ src: '/replaced.jpg' }) }));
  });

  it('does not show add, delete or reorder actions', () => {
    renderEditor(onlyImages);

    expect(screen.queryByText(/Додати|Видалити/)).not.toBeInTheDocument();
  });
});
