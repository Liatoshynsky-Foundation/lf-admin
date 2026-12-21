import type { Db } from 'mongodb';

const TARGET_COLLECTIONS = ['pages', 'draftpages'];
const BIOGRAPHY_SLUG = 'biography';

export const OLD_CAPTION_TEXT = 'Тетяна Гомон та команда Фонду Лятошинського';

export const NEW_CAPTION = { uk: 'Маргарита Царевич', en: 'Marharyta Tsarevych' };

type Caption = { uk?: string; en?: string };

const isOldCaption = (caption: Caption | undefined) => Boolean(caption?.uk?.includes(OLD_CAPTION_TEXT));

export const replaceCaption = (node: unknown): unknown => {
  if (Array.isArray(node)) return node.map(replaceCaption);
  if (!node || typeof node !== 'object') return node;

  const entries = Object.entries(node).map(([key, value]) => {
    if (key === 'caption' && isOldCaption(value as Caption)) return [key, NEW_CAPTION];
    return [key, replaceCaption(value)];
  });

  return Object.fromEntries(entries);
};

const migrateCollection = async (db: Db, collectionName: string): Promise<void> => {
  const collection = db.collection(collectionName);
  const page = await collection.findOne<{ blocks?: Record<string, unknown> }>({ slug: BIOGRAPHY_SLUG });

  if (!page?.blocks) return;

  const blocks = replaceCaption(page.blocks);

  if (JSON.stringify(blocks) === JSON.stringify(page.blocks)) return;

  await collection.updateOne({ slug: BIOGRAPHY_SLUG }, { $set: { blocks, updatedAt: new Date() } });
};

export async function up(db: Db): Promise<void> {
  await Promise.all(TARGET_COLLECTIONS.map((collectionName) => migrateCollection(db, collectionName)));
}

export async function down(_db: Db): Promise<void> {
  // Intentionally empty: the old caption was incorrect, so it should not be restored.
}
