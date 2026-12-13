import mongoose, { Model, Schema, Types } from 'mongoose';

import type { LocalizedString } from '~/domain/entities/BaseContent';
import { translatedFieldUnrequiredSchema } from '~/infrastructure/models/commonSchemas';

export type DbPartnerItem = {
  _id: Types.ObjectId;
  logo: string;
  alt: LocalizedString;
  url: string;
};

export type DbPartners = {
  _id: Types.ObjectId;
  slug: string;
  items: DbPartnerItem[];
  createdAt: Date | string;
  updatedAt: Date | string;
};

const partnerItemSchema = new Schema({
  logo: { type: String, default: '' },
  alt: { type: translatedFieldUnrequiredSchema, default: () => ({ uk: '', en: '' }) },
  url: { type: String, default: '' }
});

const partnersSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    items: { type: [partnerItemSchema], default: [] }
  },
  {
    timestamps: true,
    collection: 'partners'
  }
);

const PartnersModel: Model<DbPartners> =
  mongoose.models.Partners || mongoose.model<DbPartners>('Partners', partnersSchema);

export default PartnersModel;
