import { Model, Types } from 'mongoose';

import type { FaqItem } from '~/domain/entities/Faq';
import type { FaqItemInput, IFaqRepository } from '~/domain/repositories/faqRepository';
import dbConnect from '~/infrastructure/db/connect';
import type { DbFaq, DbFaqItem } from '~/infrastructure/models/faq.model';

export const FAQ_SLUG = 'faq';

type FaqRepositoryDeps = Readonly<{
  FaqModel: Pick<Model<DbFaq>, 'findOne' | 'findOneAndUpdate'>;
}>;

const toEntity = ({ _id, question, answer }: DbFaqItem): FaqItem => ({ id: _id.toString(), question, answer });

const toDbItem = ({ id, question, answer }: FaqItemInput): DbFaqItem => ({
  _id: id && Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : new Types.ObjectId(),
  question,
  answer
});

export const FaqRepository = ({ FaqModel }: FaqRepositoryDeps): IFaqRepository => ({
  findFaqItems: async (): Promise<FaqItem[]> => {
    await dbConnect();

    const doc = await FaqModel.findOne({ slug: FAQ_SLUG }).lean<DbFaq>().exec();

    return (doc?.items ?? []).map(toEntity);
  },

  updateFaqItems: async (items: FaqItemInput[]): Promise<FaqItem[]> => {
    await dbConnect();

    const doc = await FaqModel.findOneAndUpdate(
      { slug: FAQ_SLUG },
      { $set: { items: items.map(toDbItem) } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
      .lean<DbFaq>()
      .exec();

    return (doc?.items ?? []).map(toEntity);
  }
});
