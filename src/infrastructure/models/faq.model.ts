import mongoose, { Model, Schema, Types } from 'mongoose';

import type { LocalizedRichText, LocalizedString } from '~/domain/entities/BaseContent';

export type DbFaqItem = {
  _id: Types.ObjectId;
  question: LocalizedString;
  answer: LocalizedRichText;
};

export type DbFaq = {
  _id: Types.ObjectId;
  slug: string;
  items: DbFaqItem[];
  createdAt: Date | string;
  updatedAt: Date | string;
};

const localizedQuestionSchema = new Schema(
  {
    uk: { type: String, default: '' },
    en: { type: String, default: '' }
  },
  { _id: false }
);

const localizedAnswerSchema = new Schema(
  {
    uk: { type: Schema.Types.Mixed, default: null },
    en: { type: Schema.Types.Mixed, default: null }
  },
  { _id: false }
);

const faqItemSchema = new Schema({
  question: { type: localizedQuestionSchema, required: true },
  answer: { type: localizedAnswerSchema, required: true }
});

const faqSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    items: { type: [faqItemSchema], default: [] }
  },
  {
    timestamps: true,
    collection: 'faq'
  }
);

const FaqModel: Model<DbFaq> = mongoose.models.Faq || mongoose.model<DbFaq>('Faq', faqSchema);

export default FaqModel;
