/**
 * @jest-environment node
 */
jest.unmock('mongoose');

import { BrandingInfo } from './foundationInfoBranding';
import { ContactInfo } from './foundationInfoContact';

describe('foundation contact models', () => {
  it('allows empty localized organization names', () => {
    const brandingInfo = new BrandingInfo({
      slug: 'branding-info',
      foundationName: { uk: '', en: '' },
      supportButtonLink: 'https://example.org'
    });

    expect(brandingInfo.validateSync()).toBeUndefined();
  });

  it('allows empty localized organization addresses', () => {
    const contactInfo = new ContactInfo({
      slug: 'contact-info',
      address: { uk: '', en: '' },
      email: '',
      phone: '',
      socialLinks: []
    });

    expect(contactInfo.validateSync()).toBeUndefined();
  });
});
