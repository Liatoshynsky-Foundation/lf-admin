import { faqItemsInput, paragraphDoc } from './__mock__/faq';
import { FaqMutation } from './faqMutation';
import { FAQ_ANSWER_MAX_LENGTH, FAQ_MAX_ITEMS, FAQ_QUESTION_MAX_LENGTH } from '~/constants/faq';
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

    it('accepts questions and answers at their configured maximum lengths', async () => {
      const items = [
        {
          ...emptyItem,
          question: { uk: 'q'.repeat(FAQ_QUESTION_MAX_LENGTH), en: '' },
          answer: { uk: paragraphDoc('a'.repeat(FAQ_ANSWER_MAX_LENGTH)), en: null }
        }
      ];
      updateFaqItems.mockResolvedValue(items);

      await expect(FaqMutation.updateFaqItems({}, { items }, authorizedContext)).resolves.toEqual(items);
      expect(updateFaqItems).toHaveBeenCalledWith(items);
    });

    it.each([
      [
        'question exceeds its limit',
        [{ ...emptyItem, question: { uk: 'a'.repeat(FAQ_QUESTION_MAX_LENGTH + 1), en: '' } }]
      ],
      [
        'answer exceeds its limit',
        [{ ...emptyItem, answer: { uk: paragraphDoc('a'.repeat(FAQ_ANSWER_MAX_LENGTH + 1)), en: null } }]
      ],
      ['item count exceeds its limit', Array(FAQ_MAX_ITEMS + 1).fill(emptyItem)]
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
