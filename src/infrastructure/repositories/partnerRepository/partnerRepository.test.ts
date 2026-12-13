import { Types } from 'mongoose';

import { PartnerRepository,PARTNERS_SLUG } from './partnerRepository';
import type { DbPartnerItem } from '~/infrastructure/models/partner.model';
import { partnerItemsInput } from '~/interfaces/graphql/resolvers/partners/__mock__/partners';

jest.mock('mongoose', () => {
  let created = 0;

  class ObjectId {
    private readonly value: string;

    constructor(value?: string) {
      created += 1;
      this.value = value ?? created.toString(16).padStart(24, '0');
    }

    toString() {
      return this.value;
    }

    static isValid(value: string) {
      return /^[0-9a-f]{24}$/i.test(value);
    }
  }

  return { Types: { ObjectId } };
});
jest.mock('~/infrastructure/db/connect', () => jest.fn());

const FIRST_ID = new Types.ObjectId().toString();
const SECOND_ID = new Types.ObjectId().toString();

const leanResult = (items: DbPartnerItem[] | null) => ({
  lean: () => ({ exec: async () => (items ? { slug: PARTNERS_SLUG, items } : null) })
});

const withId = (id: string, item: (typeof partnerItemsInput)[number]): DbPartnerItem => ({
  _id: new Types.ObjectId(id),
  ...item
});

describe('PartnerRepository', () => {
  const findOne = jest.fn();
  const findOneAndUpdate = jest.fn();
  const repository = PartnerRepository({ PartnersModel: { findOne, findOneAndUpdate } });

  beforeEach(() => {
    jest.clearAllMocks();
    findOneAndUpdate.mockImplementation((_filter, update) => leanResult(update.$set.items));
  });

  it('returns an empty list when the section has never been saved', async () => {
    findOne.mockReturnValue(leanResult(null));

    expect(await repository.findPartnerItems()).toEqual([]);
    expect(findOne).toHaveBeenCalledWith({ slug: PARTNERS_SLUG });
  });

  it('returns saved records with string ids in saved order', async () => {
    const [first, second] = partnerItemsInput;
    findOne.mockReturnValue(leanResult([withId(FIRST_ID, first), withId(SECOND_ID, second)]));

    expect(await repository.findPartnerItems()).toEqual([
      { id: FIRST_ID, ...first },
      { id: SECOND_ID, ...second }
    ]);
  });

  it('saves the whole list with one upsert and keeps the order', async () => {
    const saved = await repository.updatePartnerItems(partnerItemsInput);

    expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(findOneAndUpdate.mock.calls[0][0]).toEqual({ slug: PARTNERS_SLUG });
    expect(findOneAndUpdate.mock.calls[0][2]).toMatchObject({ new: true, upsert: true });
    expect(saved.map(({ id: _id, ...rest }) => rest)).toEqual(partnerItemsInput);
  });

  it('reuses valid ids and creates new ids for unknown ones', async () => {
    const [first, second] = partnerItemsInput;

    const [kept, created] = await repository.updatePartnerItems([
      { ...first, id: FIRST_ID },
      { ...second, id: 'temporary-id' }
    ]);

    expect(kept.id).toBe(FIRST_ID);
    expect(Types.ObjectId.isValid(created.id)).toBe(true);
    expect(created.id).not.toBe('temporary-id');
  });

  it('saves an empty list when all records are deleted', async () => {
    expect(await repository.updatePartnerItems([])).toEqual([]);
    expect(findOneAndUpdate.mock.calls[0][1]).toEqual({ $set: { items: [] } });
  });
});
