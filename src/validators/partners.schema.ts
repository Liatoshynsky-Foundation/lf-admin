import { z } from 'zod';

import {
  PARTNER_ALT_MAX_LENGTH,
  PARTNER_URL_MAX_LENGTH,
  PARTNERS_MAX_ITEMS,
  PARTNERS_VALIDATION_MESSAGES
} from '~/constants/partners';

const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const optionalHttpUrl = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || isHttpUrl(value), message);

const altSchema = z.string().max(PARTNER_ALT_MAX_LENGTH, PARTNERS_VALIDATION_MESSAGES.altTooLong).default('');

const partnerItemSchema = z.object({
  id: z.string().optional(),
  logo: optionalHttpUrl(PARTNERS_VALIDATION_MESSAGES.logoInvalid).default(''),
  alt: z
    .object({
      uk: altSchema,
      en: altSchema
    })
    .default({ uk: '', en: '' }),
  url: optionalHttpUrl(PARTNERS_VALIDATION_MESSAGES.urlInvalid)
    .pipe(z.string().max(PARTNER_URL_MAX_LENGTH, PARTNERS_VALIDATION_MESSAGES.urlTooLong))
    .default('')
});

export const zPartnerItemsSchema = z
  .array(partnerItemSchema)
  .max(PARTNERS_MAX_ITEMS, PARTNERS_VALIDATION_MESSAGES.itemsLimit);
  