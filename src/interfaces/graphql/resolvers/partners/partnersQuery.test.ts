import { partnerItemsInput } from './__mock__/partners';
import { PartnersQuery } from './partnersQuery';
import type { PartnerItem } from '~/domain/entities/Partner';
import type { IPartnerRepository } from '~/domain/repositories/partnerRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const storedItems: PartnerItem[] = partnerItemsInput.map((item, index) => ({ id: String(index), ...item }));

describe('PartnersQuery', () => {
  const findPartnerItems = jest.fn<Promise<PartnerItem[]>, []>();
  const repository: Partial<IPartnerRepository> = { findPartnerItems };
  const authorizedContext = createMockContext(true, 'partnerRepository', repository);
  const unauthorizedContext = createMockContext(false, 'partnerRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  describe('partnerItems', () => {
    it('returns repository items', async () => {
      findPartnerItems.mockResolvedValue(storedItems);

      await expect(PartnersQuery.partnerItems({}, {}, authorizedContext)).resolves.toEqual(storedItems);
    });

    it('rejects unauthorized users before accessing the repository', async () => {
      await expect(PartnersQuery.partnerItems({}, {}, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(findPartnerItems).not.toHaveBeenCalled();
    });
  });
});
