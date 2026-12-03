import { faqItemsInput } from './__mock__/faq';
import { FaqQuery } from './faqQuery';
import type { FaqItem } from '~/domain/entities/Faq';
import type { IFaqRepository } from '~/domain/repositories/faqRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const storedItems: FaqItem[] = faqItemsInput.map((item, index) => ({ id: String(index), ...item }));

describe('FaqQuery', () => {
  const findFaqItems = jest.fn<Promise<FaqItem[]>, []>();
  const repository: Partial<IFaqRepository> = { findFaqItems };
  const authorizedContext = createMockContext(true, 'faqRepository', repository);
  const unauthorizedContext = createMockContext(false, 'faqRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  describe('faqItems', () => {
    it('returns repository items', async () => {
      findFaqItems.mockResolvedValue(storedItems);

      await expect(FaqQuery.faqItems({}, {}, authorizedContext)).resolves.toEqual(storedItems);
    });

    it('rejects unauthorized users before accessing the repository', async () => {
      await expect(FaqQuery.faqItems({}, {}, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(findFaqItems).not.toHaveBeenCalled();
    });
  });
});
