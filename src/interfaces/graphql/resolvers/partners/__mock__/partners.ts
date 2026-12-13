import type { PartnerItemInput } from '~/domain/repositories/partnerRepository';

export const partnerItemsInput: PartnerItemInput[] = [
  {
    logo: 'https://storage.example.com/partner-logo.png',
    alt: { uk: 'Логотип партнера', en: 'Partner logo' },
    url: 'https://partner.example.com'
  },
  {
    logo: '',
    alt: { uk: 'Лише українською', en: '' },
    url: ''
  }
];
