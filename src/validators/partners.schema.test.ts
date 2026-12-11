import { PARTNER_ALT_MAX_LENGTH, PARTNER_URL_MAX_LENGTH, PARTNERS_MAX_ITEMS } from '~/constants/partners';
import { partnerItemsInput } from '~/interfaces/graphql/resolvers/partners/__mock__/partners';
import { zPartnerItemsSchema } from '~/validators/partners.schema';

const emptyItem = { logo: '', alt: { uk: '', en: '' }, url: '' };

describe('zPartnerItemsSchema', () => {
  it('accepts an empty list', () => {
    expect(zPartnerItemsSchema.parse([])).toEqual([]);
  });

  it('accepts empty and partially completed records and keeps their order', () => {
    const input = [emptyItem, ...partnerItemsInput];

    expect(zPartnerItemsSchema.parse(input)).toEqual(input);
  });

  it('fills missing optional fields with empty values', () => {
    expect(zPartnerItemsSchema.parse([{}])).toEqual([emptyItem]);
    expect(zPartnerItemsSchema.parse([{ alt: { uk: 'Лого' } }])).toEqual([
      { ...emptyItem, alt: { uk: 'Лого', en: '' } }
    ]);
  });

  it('keeps the record id', () => {
    const [parsed] = zPartnerItemsSchema.parse([{ ...emptyItem, id: 'partner-1' }]);

    expect(parsed.id).toBe('partner-1');
  });

  it('accepts alt text and URL at the max length', () => {
    const url = `https://example.com/${'a'.repeat(PARTNER_URL_MAX_LENGTH - 'https://example.com/'.length)}`;
    const item = { ...emptyItem, alt: { uk: 'a'.repeat(PARTNER_ALT_MAX_LENGTH), en: '' }, url };

    expect(zPartnerItemsSchema.safeParse([item]).success).toBe(true);
  });

  it.each([
    ['too long UA alt text', { ...emptyItem, alt: { uk: 'a'.repeat(PARTNER_ALT_MAX_LENGTH + 1), en: '' } }],
    ['too long EN alt text', { ...emptyItem, alt: { uk: '', en: 'a'.repeat(PARTNER_ALT_MAX_LENGTH + 1) } }],
    ['too long URL', { ...emptyItem, url: `https://example.com/${'a'.repeat(PARTNER_URL_MAX_LENGTH)}` }],
    ['URL without protocol', { ...emptyItem, url: 'example.com' }],
    ['URL with another protocol', { ...emptyItem, url: 'ftp://example.com' }],
    ['javascript URL', { ...emptyItem, url: 'javascript:alert(1)' }],
    ['invalid logo URL', { ...emptyItem, logo: 'not a url' }]
  ])('rejects %s', (_description, item) => {
    expect(zPartnerItemsSchema.safeParse([item]).success).toBe(false);
  });

  it('accepts http and https URLs', () => {
    expect(zPartnerItemsSchema.safeParse([{ ...emptyItem, url: 'http://example.com' }]).success).toBe(true);
    expect(zPartnerItemsSchema.safeParse([{ ...emptyItem, url: 'https://example.com' }]).success).toBe(true);
  });

  it('accepts up to the max number of records', () => {
    expect(zPartnerItemsSchema.safeParse(Array(PARTNERS_MAX_ITEMS).fill(emptyItem)).success).toBe(true);
    expect(zPartnerItemsSchema.safeParse(Array(PARTNERS_MAX_ITEMS + 1).fill(emptyItem)).success).toBe(false);
  });
});
