import { DbFaq, FAQ_SLUG, FaqRepository } from './faqRepository';
import { faqItemsInput, FIRST_ID, SECOND_ID } from '~/interfaces/graphql/resolvers/faq/__mock__/faq';

jest.mock('mongoose', () => {
  let counter = 0;

  const MockObjectId = function (this: { toString: () => string }) {
    const value = String((counter += 1));
    this.toString = () => value;
  };

  return {
    Types: { ObjectId: MockObjectId }
  };
});

jest.mock('~/infrastructure/db/connect', () => jest.fn());

const query = <T>(value: T) => {
  const result = {
    lean: jest.fn(),
    exec: jest.fn().mockResolvedValue(value)
  };
  result.lean.mockReturnValue(result);
  return result;
};

const rejectedQuery = (error: unknown) => {
  const result = {
    lean: jest.fn(),
    exec: jest.fn().mockRejectedValue(error)
  };
  result.lean.mockReturnValue(result);
  return result;
};

const objectId = (id: string) => ({ toString: () => id });

const dbFaq = (items: DbFaq['items']): DbFaq => ({
  _id: objectId('1'),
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

    it('returns stored records in stored order', async () => {
      findOne.mockReturnValue(
        query(
          dbFaq([
            { _id: objectId(SECOND_ID), ...faqItemsInput[1] },
            { _id: objectId(FIRST_ID), ...faqItemsInput[0] }
          ])
        )
      );

      const items = await repository.findFaqItems();

      expect(items.map(({ id }) => id)).toEqual([SECOND_ID, FIRST_ID]);
      expect(items[1]).toEqual({ id: FIRST_ID, ...faqItemsInput[0] });
    });

    it('fills missing localized fields with empty values', async () => {
      findOne.mockReturnValue(query(dbFaq([{ _id: objectId(FIRST_ID) }])));

      await expect(repository.findFaqItems()).resolves.toEqual([
        { id: FIRST_ID, question: { uk: '', en: '' }, answer: { uk: null, en: null } }
      ]);
    });

    it('rethrows storage errors', async () => {
      findOne.mockReturnValue(rejectedQuery(new Error('db down')));

      await expect(repository.findFaqItems()).rejects.toThrow('db down');
    });
  });

  describe('updateFaqItems', () => {
    it('replaces the whole list in one upsert, keeping submitted order', async () => {
      findOneAndUpdate.mockImplementation((_filter, update) => query(dbFaq(update.$set.items)));

      const result = await repository.updateFaqItems(faqItemsInput);

      expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
      const [filter, update, options] = findOneAndUpdate.mock.calls[0];
      expect(filter).toEqual({ slug: FAQ_SLUG });
      expect(options).toMatchObject({ new: true, upsert: true, runValidators: true });
      expect(update.$set.items).toHaveLength(faqItemsInput.length);
      expect(result.map(({ question, answer }) => ({ question, answer }))).toEqual(faqItemsInput);
    });

    it('stores an empty list to remove all records', async () => {
      findOneAndUpdate.mockImplementation((_filter, update) => query(dbFaq(update.$set.items)));

      await expect(repository.updateFaqItems([])).resolves.toEqual([]);
      expect(findOneAndUpdate.mock.calls[0][1]).toEqual({ $set: { items: [] } });
    });

    it('retries once on duplicate key error', async () => {
      findOneAndUpdate
        .mockReturnValueOnce(rejectedQuery({ code: 11000 }))
        .mockImplementationOnce((_filter, update) => query(dbFaq(update.$set.items)));

      const result = await repository.updateFaqItems(faqItemsInput);

      expect(findOneAndUpdate).toHaveBeenCalledTimes(2);
      expect(result.map(({ question, answer }) => ({ question, answer }))).toEqual(faqItemsInput);
    });

    it('rethrows persistence errors', async () => {
      findOneAndUpdate.mockReturnValue(rejectedQuery(new Error('write failed')));

      await expect(repository.updateFaqItems(faqItemsInput)).rejects.toThrow('write failed');
    });
  });
});
