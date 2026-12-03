import { faqItemsInput } from './__mock__/faq';
import { FaqMutation } from './faqMutation';
import type { IFaqRepository } from '~/domain/repositories/faqRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const emptyItem = { question: { uk: '', en: '' }, answer: { uk: null, en: null } };

describe('FaqMutation', () => {
  const updateFaqItems = jest.fn();
  const repository: Partial<IFaqRepository> = { updateFaqItems };
  const authorizedContext = createMockContext(true, 'faqRepository', repository);
  const unauthorizedContext = createMockContext(false, 'faqRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  describe('updateFaqItems', () => {
    it('saves validated items and returns repository result', async () => {
      const saved = faqItemsInput.map((item, index) => ({ id: String(index), ...item }));
      updateFaqItems.mockResolvedValue(saved);

      await expect(FaqMutation.updateFaqItems({}, { items: faqItemsInput }, authorizedContext)).resolves.toEqual(saved);
      expect(updateFaqItems).toHaveBeenCalledWith(faqItemsInput);
    });

    it.each([
      ['too long question', [{ ...emptyItem, question: { uk: 'a'.repeat(151), en: '' } }]],
      ['too many items', Array(101).fill(emptyItem)]
    ])('rejects invalid input (%s) without saving', async (_description, items) => {
      await expect(FaqMutation.updateFaqItems({}, { items }, authorizedContext)).rejects.toMatchObject({
        message: 'Invalid FAQ input',
        extensions: { code: 'FAQ_VALIDATION_ERROR', issues: expect.any(Array) }
      });
      expect(updateFaqItems).not.toHaveBeenCalled();
    });

    it('rejects unauthorized users without saving', async () => {
      await expect(FaqMutation.updateFaqItems({}, { items: [] }, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(updateFaqItems).not.toHaveBeenCalled();
    });
  });
});
