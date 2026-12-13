import { Model, Types } from 'mongoose';

import type { PartnerItem } from '~/domain/entities/Partner';
import type { IPartnerRepository, PartnerItemInput } from '~/domain/repositories/partnerRepository';
import dbConnect from '~/infrastructure/db/connect';
import type { DbPartnerItem, DbPartners } from '~/infrastructure/models/partner.model';

export const PARTNERS_SLUG = 'partners';

type PartnerRepositoryDeps = Readonly<{
  PartnersModel: Pick<Model<DbPartners>, 'findOne' | 'findOneAndUpdate'>;
}>;

const toEntity = ({ _id, logo, alt, url }: DbPartnerItem): PartnerItem => ({ id: _id.toString(), logo, alt, url });

const toDbItem = ({ id, logo, alt, url }: PartnerItemInput): DbPartnerItem => ({
  _id: id && Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : new Types.ObjectId(),
  logo,
  alt,
  url
});

export const PartnerRepository = ({ PartnersModel }: PartnerRepositoryDeps): IPartnerRepository => ({
  findPartnerItems: async (): Promise<PartnerItem[]> => {
    await dbConnect();

    const doc = await PartnersModel.findOne({ slug: PARTNERS_SLUG }).lean<DbPartners>().exec();

    return (doc?.items ?? []).map(toEntity);
  },

  updatePartnerItems: async (items: PartnerItemInput[]): Promise<PartnerItem[]> => {
    await dbConnect();

    const doc = await PartnersModel.findOneAndUpdate(
      { slug: PARTNERS_SLUG },
      { $set: { items: items.map(toDbItem) } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
      .lean<DbPartners>()
      .exec();

    return (doc?.items ?? []).map(toEntity);
  }
});
