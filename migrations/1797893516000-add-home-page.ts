import type { Db } from 'mongodb';
import fs from 'node:fs';
import path from 'node:path';

import { PageCategories, PageStatus } from '~/types/enums/common.enums';

const SLUG = 'home';
const COLLECTION = 'pages';
const DRAFTS_COLLECTION = 'draftpages';
const MIGRATION_ID = '1797893516000-add-home-page';
const CONTENT_PATH = path.resolve(process.cwd(), 'migrations/data/home-page-content.json');

// Each string is a separate paragraph, **text** is bold.
type LocalizedParagraphs = { uk: string[]; en: string[] };
type ContentImage = { file: string; alt: { uk: string; en: string }; caption?: LocalizedParagraphs };

interface HomePageContent {
  intro: { quoteText: LocalizedParagraphs; quoteSource: LocalizedParagraphs; text: LocalizedParagraphs; image: ContentImage };
  biography: { shortText: LocalizedParagraphs; text: LocalizedParagraphs };
  gallery: { photos: ContentImage[] };
  music: { text: LocalizedParagraphs };
  events: { text: LocalizedParagraphs };
  news: { text: LocalizedParagraphs };
  archive: { quoteText: LocalizedParagraphs; quoteSource: LocalizedParagraphs };
  partners: { text: LocalizedParagraphs };
}

type OfficeQuote = { text?: unknown; source?: unknown };
type AboutUsPage = { blocks?: { LiatoshynskyOffice?: { quote?: OfficeQuote } } };

const toParagraph = (paragraph: string) => ({
  type: 'paragraph',
  content: paragraph
    .split('**')
    .map((text, index) => ({ type: 'text', ...(index % 2 === 1 && { marks: [{ type: 'bold' }] }), text }))
    .filter(({ text }) => text)
});

const toDoc = (paragraphs: string[] = []) => ({ type: 'doc', content: paragraphs.map(toParagraph) });

const toLocalizedDoc = (value?: LocalizedParagraphs) => ({ uk: toDoc(value?.uk), en: toDoc(value?.en) });

export const buildHomeBlocks = (content: HomePageContent, baseStorageUrl: string, archiveQuote?: OfficeQuote) => {
  const { intro, biography, gallery, music, events, news, archive, partners } = content;
  const toImage = ({ file, alt }: ContentImage) => ({ src: `${baseStorageUrl}/photos/${file}`, alt, crop: null });

  return {
    HomeIntro: {
      quoteText: toLocalizedDoc(intro.quoteText),
      quoteSource: toLocalizedDoc(intro.quoteSource),
      text: toLocalizedDoc(intro.text),
      image: toImage(intro.image)
    },
    HomeBiography: {
      shortText: toLocalizedDoc(biography.shortText),
      text: toLocalizedDoc(biography.text)
    },
    HomeGallery: {
      photos: gallery.photos.map((photo, index) => ({
        id: `home-photo-${index + 1}`,
        ...toImage(photo),
        caption: toLocalizedDoc(photo.caption)
      }))
    },
    HomeMusic: { text: toLocalizedDoc(music.text) },
    HomeEvents: { text: toLocalizedDoc(events.text) },
    HomeNews: { text: toLocalizedDoc(news.text) },
    HomeArchive: {
      quoteText: archiveQuote?.text ?? toLocalizedDoc(archive.quoteText),
      quoteSource: archiveQuote?.source ?? toLocalizedDoc(archive.quoteSource)
    },
    HomePartners: { text: toLocalizedDoc(partners.text) }
  };
};

export async function up(db: Db): Promise<void> {
  const baseStorageUrl = process.env.STORAGE_BASE_URL;

  if (!baseStorageUrl) throw new Error('Provide STORAGE_BASE_URL');

  const pages = db.collection(COLLECTION);

  if (await pages.findOne({ slug: SLUG })) return;

  // The site shows the archive quote from the About us page, so the Home page starts with its copy.
  const aboutUs = await pages.findOne<AboutUsPage>({ slug: 'about-us' });
  const content = JSON.parse(fs.readFileSync(CONTENT_PATH, 'utf8')) as HomePageContent;
  const blocks = buildHomeBlocks(content, baseStorageUrl, aboutUs?.blocks?.LiatoshynskyOffice?.quote);
  const now = new Date();

  await pages.insertOne({
    slug: SLUG,
    title: { uk: 'Головна сторінка', en: 'Home page' },
    status: PageStatus.Published,
    category: PageCategories.Foundation,
    pageType: 'HomePage',
    coverImage: {
      src: blocks.HomeIntro.image.src,
      alt: { uk: 'Головна сторінка', en: 'Home page' }
    },
    blocks,
    blocksOrder: Object.keys(blocks),
    description: {
      uk: 'Ласкаво просимо до Фундації Лятошинського. Відкрийте для себе спадщину Бориса Лятошинського та підтримайте українську музичну культуру.',
      en: 'Welcome to the Liatoshynsky Foundation. Discover the legacy of Borys Liatoshynsky and support Ukrainian musical heritage.'
    },
    keywords: { uk: '', en: '' },
    canonicalUrl: { uk: '', en: '' },
    allowIndexation: { uk: true, en: true },
    _migrationId: MIGRATION_ID,
    createdAt: now,
    updatedAt: now
  });
}

export async function down(db: Db): Promise<void> {
  const { deletedCount } = await db.collection(COLLECTION).deleteOne({ slug: SLUG, _migrationId: MIGRATION_ID });

  if (deletedCount) await db.collection(DRAFTS_COLLECTION).deleteOne({ slug: SLUG });
}
