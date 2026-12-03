import { faqItemsInput } from './__mock__/faq';
import { FaqMutation } from './faqMutation';
import { FaqQuery } from './faqQuery';
import type { FaqItem } from '~/domain/entities/Faq';
import type { FaqItemInput, IFaqRepository } from '~/domain/repositories/faqRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const createInMemoryRepository = () => {
  let saved: FaqItem[] = [];
  let nextId = 0;

  const repository: jest.Mocked<IFaqRepository> = {
    findFaqItems: jest.fn(async () => structuredClone(saved)),
    updateFaqItems: jest.fn(async (items: FaqItemInput[]) => {
      saved = items.map((item) => ({
        id: String((nextId += 1)),
        ...structuredClone(item)
      }));
      return structuredClone(saved);
    })
  };

  return repository;
};

const tooManyItems = Array.from({ length: 101 }, () => ({
  question: { uk: '', en: '' },
  answer: { uk: null, en: null }
}));

describe('FaqMutation', () => {
  let repository: jest.Mocked<IFaqRepository>;
  let authorizedContext: ReturnType<typeof createMockContext>;
  let unauthorizedContext: ReturnType<typeof createMockContext>;

  const load = () => FaqQuery.faqItems({}, {}, authorizedContext);
  const save = (items: FaqItemInput[]) => FaqMutation.updateFaqItems({}, { items }, authorizedContext);

  beforeEach(() => {
    repository = createInMemoryRepository();
    authorizedContext = createMockContext(true, 'faqRepository', repository);
    unauthorizedContext = createMockContext(false, 'faqRepository', repository);
  });

  describe('updateFaqItems', () => {
    it('saves and reloads records in submitted order with both languages and formatting', async () => {
      const reversed = [...faqItemsInput].reverse();

      const saved = await save(reversed);
      const reloaded = await load();

      expect(reloaded).toEqual(saved);
      expect(reloaded.map(({ question, answer }) => ({ question, answer }))).toEqual(reversed);
    });

    it('removes omitted records and clears everything on an empty list', async () => {
      await save(faqItemsInput);

      await save([faqItemsInput[0]]);
      await expect(load()).resolves.toHaveLength(1);

      await save([]);
      await expect(load()).resolves.toEqual([]);
    });

    it('keeps the previously saved list when a submission is rejected', async () => {
      await save(faqItemsInput);
      const before = await load();
      repository.updateFaqItems.mockClear();

      const invalid: FaqItemInput[] = [
        faqItemsInput[1],
        { question: { uk: 'a'.repeat(151), en: '' }, answer: { uk: null, en: null } }
      ];

      await expect(save(invalid)).rejects.toMatchObject({
        message: 'Invalid FAQ input',
        extensions: { code: 'FAQ_VALIDATION_ERROR', issues: expect.any(Array) }
      });
      await expect(save(tooManyItems)).rejects.toMatchObject({ extensions: { code: 'FAQ_VALIDATION_ERROR' } });

      expect(repository.updateFaqItems).not.toHaveBeenCalled();
      await expect(load()).resolves.toEqual(before);
    });

    it('keeps previously saved records when persistence fails on save', async () => {
      await save(faqItemsInput);
      const before = await load();
      repository.updateFaqItems.mockRejectedValueOnce(new Error('write failed'));

      await expect(save([faqItemsInput[1]])).rejects.toThrow('write failed');
      await expect(load()).resolves.toEqual(before);
    });

    it('rejects unauthorized users before validation or persistence', async () => {
      await expect(FaqMutation.updateFaqItems({}, { items: [] }, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });

      expect(repository.updateFaqItems).not.toHaveBeenCalled();
    });
  });
});
