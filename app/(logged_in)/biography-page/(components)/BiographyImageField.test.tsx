import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createBiographyImage } from './biography.fixtures';
import { BiographyImageField } from './BiographyImageField';
import { createDocNode } from '~/__mocks__/utils';
import { PAGE_IDS } from '~/constants/pageBlocks';
import type { ImageContentItem } from '~/types/blocks/contentTypes';

interface MockImageContentProps {
  item: ImageContentItem;
  pageId: string;
  onChange: (next: ImageContentItem) => void;
}

const mockImageContent = jest.fn();

jest.mock('~/shared/components/block/content-types/image-content/ImageContent', () => ({
  ImageContent: (props: MockImageContentProps) => {
    mockImageContent(props);
    const { item, onChange } = props;

    return (
      <div>
        <button onClick={() => onChange({ ...item, value: { ...item.value, src: '/new.jpg' } })}>replace</button>
        <button
          onClick={() =>
            onChange({ ...item, value: { ...item.value, caption: { ...item.value.caption, uk: createDocNode('new') } } })
          }
        >
          caption
        </button>
      </div>
    );
  }
}));

const getRenderedItem = (): ImageContentItem => mockImageContent.mock.lastCall[0].item;

describe('BiographyImageField', () => {
  beforeEach(() => {
    mockImageContent.mockClear();
  });

  it('keeps the photo size and position fields when the photo is replaced', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const image = createBiographyImage('/old.jpg', { size: 'bigVertical', rectangleTopLeftCorner: true });

    render(<BiographyImageField id="img" label="Фото справа" image={image} locale="uk" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'replace' }));

    expect(getRenderedItem().label).toBe('Фото справа');
    expect(getRenderedItem().showCaption).toBe(true);
    expect(mockImageContent.mock.lastCall[0].pageId).toBe(PAGE_IDS.BIOGRAPHY);
    expect(onChange).toHaveBeenCalledWith({ ...image, src: '/new.jpg' });
  });

  it('keeps an empty caption as null until the caption is edited', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const image = createBiographyImage('/old.jpg', { caption: null });

    render(<BiographyImageField id="img" label="Фото" image={image} locale="uk" onChange={onChange} />);
    expect(getRenderedItem().value.caption).toEqual({ uk: '', en: '' });

    await user.click(screen.getByRole('button', { name: 'replace' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ caption: null }));

    await user.click(screen.getByRole('button', { name: 'caption' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ caption: { uk: createDocNode('new'), en: '' } })
    );
  });

  it('keeps the hero caption when the caption field is hidden', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const image = { src: '/hero.jpg', alt: { uk: 'Фото', en: 'Photo' }, caption: { mainText: { uk: 'a', en: 'b' } } };

    render(
      <BiographyImageField id="hero" label="Головне фото" image={image} locale="uk" showCaption={false} onChange={onChange} />
    );
    await user.click(screen.getByRole('button', { name: 'replace' }));

    expect(getRenderedItem().showCaption).toBe(false);
    expect(onChange).toHaveBeenCalledWith({ ...image, src: '/new.jpg', crop: undefined });
  });

  it('shows an error message under the photo', () => {
    render(
      <BiographyImageField
        id="img"
        label="Фото"
        image={createBiographyImage('')}
        locale="uk"
        errorMessage="Додайте зображення"
        onChange={jest.fn()}
      />
    );

    expect(screen.getByText('Додайте зображення')).toBeInTheDocument();
  });
});
