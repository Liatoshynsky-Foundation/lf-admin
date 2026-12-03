import { faqItemsInput, FIRST_ID, SECOND_ID } from './__mock__/faq';
import { FaqQuery } from './faqQuery';
import type { FaqItem } from '~/domain/entities/Faq';
import type { IFaqRepository } from '~/domain/repositories/faqRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const storedItems: FaqItem[] = [
  { id: FIRST_ID, question: faqItemsInput[0].question, answer: faqItemsInput[0].answer },
  { id: SECOND_ID, question: faqItemsInput[1].question, answer: faqItemsInput[1].answer }
];

describe('FaqQuery', () => {
  const findFaqItems = jest.fn<Promise<FaqItem[]>, []>();
  const repository: jest.Mocked<Partial<IFaqRepository>> = { findFaqItems };
  const authorizedContext = createMockContext(true, 'faqRepository', repository);
  const unauthorizedContext = createMockContext(false, 'faqRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  describe('faqItems', () => {
    it('returns an empty list when no FAQ has been saved', async () => {
      findFaqItems.mockResolvedValue([]);

      await expect(FaqQuery.faqItems({}, {}, authorizedContext)).resolves.toEqual([]);
      expect(findFaqItems).toHaveBeenCalledTimes(1);
    });

    it('returns saved records in stored order with both languages and formatting', async () => {
      findFaqItems.mockResolvedValue(storedItems);

      await expect(FaqQuery.faqItems({}, {}, authorizedContext)).resolves.toEqual(storedItems);
    });

    it('propagates storage failures instead of returning an empty list', async () => {
      findFaqItems.mockRejectedValue(new Error('db down'));

      await expect(FaqQuery.faqItems({}, {}, authorizedContext)).rejects.toThrow('db down');
    });

    it('rejects unauthorized users before accessing the repository', async () => {
      await expect(FaqQuery.faqItems({}, {}, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(findFaqItems).not.toHaveBeenCalled();
    });
  });
});
