import { Types } from 'mongoose';

import { PartnerRepository,PARTNERS_SLUG } from './partnerRepository';
import type { DbPartnerItem, DbPartners } from '~/infrastructure/models/partner.model';
import { partnerItemsInput } from '~/interfaces/graphql/resolvers/partners/__mock__/partners';

jest.mock('mongoose', () => {
  let counter = 0;

  const MockObjectId = function (this: { toString: () => string }, id?: string) {
    const value = id ?? String((counter += 1));
    this.toString = () => value;
  };

  return {
    Types: {
      ObjectId: Object.assign(MockObjectId, { isValid: (id: string) => /^[0-9a-fA-F]{24}$/.test(id) })
    }
  };
});

jest.mock('~/infrastructure/db/connect', () => jest.fn());

const EXISTING_ID = 'a'.repeat(24);

const query = <T>(value: T) => {
  const result = { lean: jest.fn(), exec: jest.fn().mockResolvedValue(value) };
  result.lean.mockReturnValue(result);
  return result;
};

const dbPartners = (items: DbPartnerItem[]): DbPartners => ({
  _id: new Types.ObjectId(),
  slug: PARTNERS_SLUG,
  items,
  createdAt: 'created',
  updatedAt: 'updated'
});

describe('PartnerRepository', () => {
  const findOne = jest.fn();
  const findOneAndUpdate = jest.fn();
  const repository = PartnerRepository({ PartnersModel: { findOne, findOneAndUpdate } });

  beforeEach(() => jest.clearAllMocks());

  describe('findPartnerItems', () => {
    it('returns an empty list when nothing has been saved', async () => {
      findOne.mockReturnValue(query(null));

      await expect(repository.findPartnerItems()).resolves.toEqual([]);
      expect(findOne).toHaveBeenCalledWith({ slug: PARTNERS_SLUG });
    });

    it('maps stored items to entities in stored order', async () => {
      const [first, second] = partnerItemsInput;
      findOne.mockReturnValue(
        query(
          dbPartners([
            { _id: new Types.ObjectId(EXISTING_ID), ...first },
            { _id: new Types.ObjectId('b'.repeat(24)), ...second }
          ])
        )
      );

      await expect(repository.findPartnerItems()).resolves.toEqual([
        { id: EXISTING_ID, ...first },
        { id: 'b'.repeat(24), ...second }
      ]);
    });
  });

  describe('updatePartnerItems', () => {
    beforeEach(() => {
      findOneAndUpdate.mockImplementation((_filter, update) => query(dbPartners(update.$set.items)));
    });

    it('replaces the whole list in one upsert, keeping submitted order', async () => {
      const result = await repository.updatePartnerItems(partnerItemsInput);

      const [filter, , options] = findOneAndUpdate.mock.calls[0];
      expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
      expect(filter).toEqual({ slug: PARTNERS_SLUG });
      expect(options).toMatchObject({ new: true, upsert: true });
      expect(result.map(({ logo, alt, url }) => ({ logo, alt, url }))).toEqual(partnerItemsInput);
    });

    it('keeps valid submitted ids and generates new ones otherwise', async () => {
      const [first, second] = partnerItemsInput;

      const result = await repository.updatePartnerItems([
        { ...first, id: EXISTING_ID },
        { ...second, id: 'not-an-object-id' }
      ]);

      expect(result[0].id).toBe(EXISTING_ID);
      expect(result[1].id).toBeTruthy();
      expect(result[1].id).not.toBe('not-an-object-id');
    });

    it('saves an empty list when all records are deleted', async () => {
      await expect(repository.updatePartnerItems([])).resolves.toEqual([]);
      expect(findOneAndUpdate.mock.calls[0][1]).toEqual({ $set: { items: [] } });
    });
  });
});
