import { fireEvent, render, screen } from '@testing-library/react';

import { createBiographyImage } from './biography.fixtures';
import { BiographyImageField } from './BiographyImageField';
import { createDocNode } from '~/__mocks__/utils';
import type { ImageContentItem } from '~/types/blocks/contentTypes';

jest.mock('~/shared/components/block/content-types/image-content/ImageContent', () => ({
  ImageContent: ({ item, onChange }: { item: ImageContentItem; onChange: (next: ImageContentItem) => void }) => (
    <div>
      <span data-testid="image-label">{`${item.label} ${String(item.showCaption)}`}</span>
      <span data-testid="image-caption">{JSON.stringify(item.value.caption)}</span>
      <button onClick={() => onChange({ ...item, value: { ...item.value, src: '/new.jpg', isTmp: false } as never })}>
        replace
      </button>
      <button
        onClick={() =>
          onChange({ ...item, value: { ...item.value, caption: { ...item.value.caption, uk: createDocNode('new') } } })
        }
      >
        caption
      </button>
    </div>
  )
}));

describe('BiographyImageField', () => {
  it('keeps the photo size and position fields when the photo is replaced', () => {
    const onChange = jest.fn();
    const image = createBiographyImage('/old.jpg', { size: 'bigVertical', rectangleTopLeftCorner: true });

    render(<BiographyImageField id="img" label="Фото справа" image={image} locale="uk" onChange={onChange} />);
    fireEvent.click(screen.getByText('replace'));

    expect(screen.getByTestId('image-label')).toHaveTextContent('Фото справа true');
    expect(onChange).toHaveBeenCalledWith({ ...image, src: '/new.jpg' });
  });

  it('keeps an empty caption as null until the caption is edited', () => {
    const onChange = jest.fn();
    const image = createBiographyImage('/old.jpg', { caption: null });

    render(<BiographyImageField id="img" label="Фото" image={image} locale="uk" onChange={onChange} />);
    expect(screen.getByTestId('image-caption')).toHaveTextContent('{"uk":"","en":""}');

    fireEvent.click(screen.getByText('replace'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ caption: null }));

    fireEvent.click(screen.getByText('caption'));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ caption: { uk: createDocNode('new'), en: '' } })
    );
  });

  it('keeps the hero caption when the caption field is hidden', () => {
    const onChange = jest.fn();
    const image = { src: '/hero.jpg', alt: { uk: 'Фото', en: 'Photo' }, caption: { mainText: { uk: 'a', en: 'b' } } };

    render(<BiographyImageField id="hero" label="Головне фото" image={image} locale="uk" showCaption={false} onChange={onChange} />);
    fireEvent.click(screen.getByText('replace'));

    expect(screen.getByTestId('image-label')).toHaveTextContent('Головне фото false');
    expect(onChange).toHaveBeenCalledWith({ ...image, src: '/new.jpg', crop: undefined });
  });
});
