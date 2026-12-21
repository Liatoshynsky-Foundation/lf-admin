import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createBiographySections } from './biography.fixtures';
import { BiographyItemEditor } from './BiographyItemEditor';
import { fieldErrorKey } from './biographyValidation';
import { createDocNode } from '~/__mocks__/utils';
import type { BiographyItem } from '~/types/store/pages/biography';

jest.mock('~/shared/components/design-system/text-field/TextField', () => ({
  CustomTextField: jest.requireActual('./biography.test-utils').MockTextField
}));

jest.mock('./BiographyImageField', () => ({
  ...jest.requireActual('./BiographyImageField'),
  BiographyImageField: jest.requireActual('./biography.test-utils').MockImageField
}));

const [firstYear, secondYear] = createBiographySections();
const [chronology, excerpt] = firstYear.items;
const [onlyImages, fullWidth] = secondYear.items;

const renderEditor = (item: BiographyItem, locale: 'uk' | 'en' = 'uk', errors = new Set<string>()) => {
  const onChange = jest.fn();
  render(<BiographyItemEditor item={item} errorPrefix="0-1" locale={locale} errors={errors} onChange={onChange} />);
  return { onChange, user: userEvent.setup() };
};

describe('BiographyItemEditor', () => {
  it('updates the chronology text for the current locale', async () => {
    const { onChange, user } = renderEditor(chronology, 'en');

    await user.click(screen.getByRole('button', { name: 'Текст хронології 1' }));

    expect(onChange).toHaveBeenCalledWith({
      ...chronology,
      listItems: [{ description: { uk: createDocNode('Хронологія'), en: createDocNode('Новий текст') } }]
    });
  });

  it('replaces the chronology photo in the same place', async () => {
    const { onChange, user } = renderEditor(chronology);

    await user.click(screen.getByRole('button', { name: 'Фото зліва: /chronology.jpg' }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ additionalImage: expect.objectContaining({ src: '/replaced.jpg', size: 'smallHorizontal' }) })
    );
  });

  it('updates the quote text and source as plain text', async () => {
    const { onChange, user } = renderEditor(excerpt);

    await user.type(screen.getByLabelText('Текст цитати'), '!');
    await user.type(screen.getByLabelText('Підпис до цитати'), '!');

    expect(onChange).toHaveBeenNthCalledWith(1, {
      ...excerpt,
      quote: { text: { uk: 'Цитата!', en: 'Quote' }, source: { uk: 'Джерело', en: 'Source' } }
    });
    expect(onChange).toHaveBeenNthCalledWith(2, {
      ...excerpt,
      quote: { text: { uk: 'Цитата', en: 'Quote' }, source: { uk: 'Джерело!', en: 'Source' } }
    });
  });

  it('shows an error for an empty quote text', () => {
    renderEditor(excerpt, 'uk', new Set([fieldErrorKey('0-1', 'quote')]));

    expect(screen.getByText('Текст цитати не може бути порожнім')).toBeInTheDocument();
  });

  it('shows an error under a photo without a file', () => {
    renderEditor(fullWidth, 'uk', new Set([fieldErrorKey('0-1', 'image')]));

    expect(screen.getByText('Додайте зображення')).toBeInTheDocument();
  });

  it('shows both photos of the photo block and replaces the right one', async () => {
    const { onChange, user } = renderEditor(onlyImages);

    expect(screen.getByRole('button', { name: 'Фото зліва: /additional.jpg' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Фото справа: /main.jpg' }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        mainImage: expect.objectContaining({ src: '/replaced.jpg', rectangleTopLeftCorner: true }),
        additionalImage: expect.objectContaining({ src: '/additional.jpg' })
      })
    );
  });

  it('replaces the full width photo', async () => {
    const { onChange, user } = renderEditor(fullWidth);

    await user.click(screen.getByRole('button', { name: 'Фото на всю ширину: /full.jpg' }));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ image: expect.objectContaining({ src: '/replaced.jpg' }) }));
  });

  it('does not show add, delete or reorder actions', () => {
    renderEditor(onlyImages);

    expect(screen.queryByText(/Додати|Видалити/)).not.toBeInTheDocument();
  });
});
