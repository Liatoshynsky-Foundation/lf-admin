import { partnerItemsInput } from './__mock__/partners';
import { PartnersMutation } from './partnersMutation';
import { PARTNER_ALT_MAX_LENGTH, PARTNERS_MAX_ITEMS } from '~/constants/partners';
import type { IPartnerRepository } from '~/domain/repositories/partnerRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';

const emptyItem = { logo: '', alt: { uk: '', en: '' }, url: '' };

describe('PartnersMutation', () => {
  const updatePartnerItems = jest.fn();
  const repository: Partial<IPartnerRepository> = { updatePartnerItems };
  const authorizedContext = createMockContext(true, 'partnerRepository', repository);
  const unauthorizedContext = createMockContext(false, 'partnerRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  describe('updatePartnerItems', () => {
    it('saves validated items and returns repository result', async () => {
      const saved = partnerItemsInput.map((item, index) => ({ id: String(index), ...item }));
      updatePartnerItems.mockResolvedValue(saved);

      await expect(
        PartnersMutation.updatePartnerItems({}, { items: partnerItemsInput }, authorizedContext)
      ).resolves.toEqual(saved);
      expect(updatePartnerItems).toHaveBeenCalledWith(partnerItemsInput);
    });

    it.each([
      ['too long alt text', [{ ...emptyItem, alt: { uk: 'a'.repeat(PARTNER_ALT_MAX_LENGTH + 1), en: '' } }]],
      ['URL without http or https', [{ ...emptyItem, url: 'ftp://example.com' }]],
      ['too many items', Array(PARTNERS_MAX_ITEMS + 1).fill(emptyItem)]
    ])('rejects invalid input (%s) without saving', async (_description, items) => {
      await expect(PartnersMutation.updatePartnerItems({}, { items }, authorizedContext)).rejects.toMatchObject({
        message: 'Invalid partners input',
        extensions: { code: 'PARTNERS_VALIDATION_ERROR', issues: expect.any(Array) }
      });
      expect(updatePartnerItems).not.toHaveBeenCalled();
    });

    it('does not save any record when one record is invalid', async () => {
      const items = [...partnerItemsInput, { ...emptyItem, url: 'invalid' }];

      await expect(PartnersMutation.updatePartnerItems({}, { items }, authorizedContext)).rejects.toMatchObject({
        extensions: { code: 'PARTNERS_VALIDATION_ERROR' }
      });
      expect(updatePartnerItems).not.toHaveBeenCalled();
    });

    it('rejects unauthorized users without saving', async () => {
      await expect(
        PartnersMutation.updatePartnerItems({}, { items: [] }, unauthorizedContext)
      ).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(updatePartnerItems).not.toHaveBeenCalled();
    });
  });
});
