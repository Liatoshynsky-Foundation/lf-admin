import type { Db } from 'mongodb';

import { down, up } from './1797893516000-add-home-page';

const createDb = (documents: Record<string, unknown> = {}, deletedCount = 1) => {
  const collections = {
    pages: {
      findOne: jest.fn(({ slug }: { slug: string }) => Promise.resolve(documents[slug] ?? null)),
      insertOne: jest.fn(),
      deleteOne: jest.fn().mockResolvedValue({ deletedCount })
    },
    draftpages: { deleteOne: jest.fn() }
  };

  return { db: { collection: (name: keyof typeof collections) => collections[name] } as unknown as Db, ...collections };
};

describe('1797893516000-add-home-page', () => {
  const originalUrl = process.env.STORAGE_BASE_URL;

  beforeEach(() => {
    process.env.STORAGE_BASE_URL = 'https://storage.test';
  });

  afterAll(() => {
    process.env.STORAGE_BASE_URL = originalUrl;
  });

  it('creates the Home page with 8 sections and the current content', async () => {
    const { db, pages } = createDb();

    await up(db);

    const page = pages.insertOne.mock.calls[0][0];
    expect(page).toMatchObject({ slug: 'home', status: 'published', title: { uk: 'Головна сторінка' } });
    expect(page.blocksOrder).toEqual([
      'HomeIntro',
      'HomeBiography',
      'HomeGallery',
      'HomeMusic',
      'HomeEvents',
      'HomeNews',
      'HomeArchive',
      'HomePartners'
    ]);
    expect(page.blocks.HomeIntro.image.src).toBe('https://storage.test/photos/main-foundation-section.jpg');
    expect(page.blocks.HomeIntro.text.en.content[0].content[0]).toEqual({
      type: 'text',
      marks: [{ type: 'bold' }],
      text: 'Welcome to the Liatoshynsky Foundation website!'
    });
    expect(page.blocks.HomeGallery.photos).toHaveLength(20);
    expect(page.blocks.HomeGallery.photos[2].caption).toEqual({
      uk: { type: 'doc', content: [] },
      en: { type: 'doc', content: [] }
    });
    expect(page.blocks.HomeArchive.quoteText.uk.content[0].content[0].text).toBe('У моєму кабінеті тепер абсолютно тихо.');
  });

  it('copies the archive quote from the About us page', async () => {
    const quote = { text: { uk: 'Цитата', en: 'Quote' }, source: { uk: 'Лист', en: 'Letter' } };
    const { db, pages } = createDb({ 'about-us': { blocks: { LiatoshynskyOffice: { quote } } } });

    await up(db);

    expect(pages.insertOne.mock.calls[0][0].blocks.HomeArchive).toEqual({
      quoteText: quote.text,
      quoteSource: quote.source
    });
  });

  it('does nothing when the Home page already exists', async () => {
    const { db, pages } = createDb({ home: { slug: 'home' } });

    await up(db);

    expect(pages.insertOne).not.toHaveBeenCalled();
  });

  it('throws when STORAGE_BASE_URL is missing', async () => {
    delete process.env.STORAGE_BASE_URL;

    await expect(up(createDb().db)).rejects.toThrow('Provide STORAGE_BASE_URL');
  });

  it('removes the created page and its draft on rollback', async () => {
    const { db, pages, draftpages } = createDb();

    await down(db);

    expect(pages.deleteOne).toHaveBeenCalledWith({ slug: 'home', _migrationId: '1797893516000-add-home-page' });
    expect(draftpages.deleteOne).toHaveBeenCalledWith({ slug: 'home' });
  });

  it('keeps the draft when the page was not created by the migration', async () => {
    const { db, draftpages } = createDb({}, 0);

    await down(db);

    expect(draftpages.deleteOne).not.toHaveBeenCalled();
  });
});
