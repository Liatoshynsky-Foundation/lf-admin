import { Model, Types } from 'mongoose';

import type { LocalizedRichText, LocalizedString } from '~/domain/entities/BaseContent';
import type { FaqItem } from '~/domain/entities/Faq';
import type { FaqItemInput, IFaqRepository } from '~/domain/repositories/faqRepository';
import dbConnect from '~/infrastructure/db/connect';

export const FAQ_SLUG = 'faq';
const MONGO_DUPLICATE_KEY_ERROR_CODE = 11000;

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === MONGO_DUPLICATE_KEY_ERROR_CODE;

export type DbFaqItem = {
  _id: { toString(): string };
  question?: Partial<LocalizedString>;
  answer?: Partial<LocalizedRichText>;
};

export type DbFaq = {
  _id: { toString(): string };
  slug: string;
  items: DbFaqItem[];
  createdAt: Date | string;
  updatedAt: Date | string;
};

type FaqRepositoryDeps = Readonly<{
  FaqModel: Pick<Model<DbFaq>, 'findOne' | 'findOneAndUpdate'>;
}>;

const toEntity = (item: DbFaqItem): FaqItem => ({
  id: item._id.toString(),
  question: {
    uk: item.question?.uk ?? '',
    en: item.question?.en ?? ''
  },
  answer: {
    uk: item.answer?.uk ?? null,
    en: item.answer?.en ?? null
  }
});

const toDbItem = ({ question, answer }: FaqItemInput): DbFaqItem => ({
  _id: new Types.ObjectId(),
  question: { uk: question.uk, en: question.en },
  answer: { uk: answer.uk ?? null, en: answer.en ?? null }
});

export const FaqRepository = ({ FaqModel }: FaqRepositoryDeps): IFaqRepository => ({
  findFaqItems: async (): Promise<FaqItem[]> => {
    await dbConnect();

    const doc = await FaqModel.findOne({ slug: FAQ_SLUG }).lean<DbFaq>().exec();

    return (doc?.items ?? []).map(toEntity);
  },

  updateFaqItems: async (items: FaqItemInput[]): Promise<FaqItem[]> => {
    await dbConnect();

    const dbItems = items.map(toDbItem);
    const upsert = () =>
      FaqModel.findOneAndUpdate(
        { slug: FAQ_SLUG },
        { $set: { items: dbItems } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      )
        .lean<DbFaq>()
        .exec();

    const doc = await upsert().catch((error: unknown) => {
      if (isDuplicateKeyError(error)) return upsert();
      throw error;
    });

    if (!doc) {
      throw new Error('FAQ_SAVE_FAILED');
    }

    return doc.items.map(toEntity);
  }
});
