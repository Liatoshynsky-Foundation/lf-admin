import mongoose, { Model, Schema } from 'mongoose';

import type { DbFaq } from '~/infrastructure/repositories/faqRepository/faqRepository';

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
  { _id: false, minimize: false }
);

const faqItemSchema = new Schema(
  {
    question: { type: localizedQuestionSchema, required: true },
    answer: { type: localizedAnswerSchema, required: true }
  },
  { minimize: false }
);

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
