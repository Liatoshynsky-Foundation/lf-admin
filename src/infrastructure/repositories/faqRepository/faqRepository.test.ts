import { Types } from 'mongoose';

import { FAQ_SLUG, FaqRepository } from './faqRepository';
import type { DbFaq, DbFaqItem } from '~/infrastructure/models/faq.model';
import { faqItemsInput } from '~/interfaces/graphql/resolvers/faq/__mock__/faq';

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

const dbFaq = (items: DbFaqItem[]): DbFaq => ({
  _id: new Types.ObjectId(),
  slug: FAQ_SLUG,
  items,
  createdAt: 'created',
  updatedAt: 'updated'
});

describe('FaqRepository', () => {
  const findOne = jest.fn();
  const findOneAndUpdate = jest.fn();
  const repository = FaqRepository({ FaqModel: { findOne, findOneAndUpdate } });

  beforeEach(() => jest.clearAllMocks());

  describe('findFaqItems', () => {
    it('returns an empty list when nothing has been saved', async () => {
      findOne.mockReturnValue(query(null));

      await expect(repository.findFaqItems()).resolves.toEqual([]);
      expect(findOne).toHaveBeenCalledWith({ slug: FAQ_SLUG });
    });

    it('maps stored items to entities in stored order', async () => {
      findOne.mockReturnValue(query(dbFaq([{ _id: new Types.ObjectId(EXISTING_ID), ...faqItemsInput[0] }])));

      await expect(repository.findFaqItems()).resolves.toEqual([{ id: EXISTING_ID, ...faqItemsInput[0] }]);
    });
  });

  describe('updateFaqItems', () => {
    beforeEach(() => {
      findOneAndUpdate.mockImplementation((_filter, update) => query(dbFaq(update.$set.items)));
    });

    it('replaces the whole list in one upsert, keeping submitted order', async () => {
      const result = await repository.updateFaqItems(faqItemsInput);

      const [filter, , options] = findOneAndUpdate.mock.calls[0];
      expect(filter).toEqual({ slug: FAQ_SLUG });
      expect(options).toMatchObject({ new: true, upsert: true });
      expect(result.map(({ question, answer }) => ({ question, answer }))).toEqual(faqItemsInput);
    });

    it('keeps valid submitted ids and generates new ones otherwise', async () => {
      const [first, second] = faqItemsInput;

      const result = await repository.updateFaqItems([
        { ...first, id: EXISTING_ID },
        { ...second, id: 'not-an-object-id' }
      ]);

      expect(result[0].id).toBe(EXISTING_ID);
      expect(result[1].id).toBeTruthy();
      expect(result[1].id).not.toBe('not-an-object-id');
    });
  });
});
