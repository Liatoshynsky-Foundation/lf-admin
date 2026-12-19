import type { Db } from 'mongodb';

import { NEW_CAPTION, replaceCaption, up } from './1797713870580-fix-biography-photo-caption';

const oldCaption = {
  uk: 'Тетяна Гомон та команда Фонду Лятошинського. 1910-ті роки',
  en: 'Tetiana Homon and the Liatoshynsky Foundation team. 1910s'
};

const otherCaption = { uk: 'Борис Лятошинський', en: 'Borys Liatoshynsky' };

const blocks = {
  heroSection: { title: { uk: 'Життєпис', en: 'Biography' } },
  biographyContent: [
    {
      id: 'year-1',
      items: [
        { id: 'item-1', type: 'OnlyImageBlock', mainImage: { src: '/a.jpg', caption: oldCaption } },
        { id: 'item-2', type: 'fullWidthImage', image: { src: '/b.jpg', caption: otherCaption } }
      ]
    }
  ]
};

const createDb = (page: unknown) => {
  const updateOne = jest.fn().mockResolvedValue({ modifiedCount: 1 });
  const findOne = jest.fn().mockResolvedValue(page);
  const collection = jest.fn(() => ({ findOne, updateOne }));

  return { db: { collection } as unknown as Db, collection, updateOne };
};

describe('fix-biography-photo-caption', () => {
  it('replaces only the incorrect caption', () => {
    const result = replaceCaption(blocks) as typeof blocks;
    const [first, second] = result.biographyContent[0].items;

    expect(first.mainImage?.caption).toEqual(NEW_CAPTION);
    expect(second.image?.caption).toEqual(otherCaption);
  });

  it('updates published and draft biography pages', async () => {
    const { db, collection, updateOne } = createDb({ blocks });

    await up(db);

    expect(collection).toHaveBeenCalledWith('pages');
    expect(collection).toHaveBeenCalledWith('draftpages');
    expect(updateOne).toHaveBeenCalledTimes(2);
    expect(updateOne.mock.calls[0][0]).toEqual({ slug: 'biography' });
  });

  it('does not update a page without the incorrect caption', async () => {
    const { db, updateOne } = createDb({ blocks: { biographyContent: [] } });

    await up(db);

    expect(updateOne).not.toHaveBeenCalled();
  });

  it('does nothing when the page is missing', async () => {
    const { db, updateOne } = createDb(null);

    await up(db);

    expect(updateOne).not.toHaveBeenCalled();
  });
});
