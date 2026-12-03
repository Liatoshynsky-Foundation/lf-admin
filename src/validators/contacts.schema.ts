import { z } from 'zod';

import { contactsValidationErrors } from '~/back-constants/errors';
import { SOCIAL_NETWORK_PLATFORMS, SocialNetworkIcon } from '~/domain/entities/Contacts';

const localizedTextSchema = z.string().trim().max(150, contactsValidationErrors.LOCALIZED_FIELD_TOO_LONG);

const localizedStringSchema = z.object({
  uk: localizedTextSchema,
  en: localizedTextSchema
});

const emailSchema = z.string().trim().refine(
  (value) => value === '' || z.email().safeParse(value).success,
  contactsValidationErrors.EMAIL_INVALID
);

const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s().-]/g, ''))
  .refine((value) => value === '' || z.e164().safeParse(value).success, contactsValidationErrors.PHONE_INVALID);

const socialNetworkIconSchema = z.enum(
  SOCIAL_NETWORK_PLATFORMS.map(({ icon }) => icon) as [SocialNetworkIcon, ...SocialNetworkIcon[]],
  { error: contactsValidationErrors.PLATFORM_INVALID }
);

export const zContactsSchema = z.object({
  contactInformation: z.object({
    foundationName: localizedStringSchema,
    address: localizedStringSchema,
    email: emailSchema,
    phone: phoneSchema
  }),
  socialNetworks: z
    .array(
      z.object({
        icon: socialNetworkIconSchema,
        link: z
          .string()
          .trim()
          .min(1, contactsValidationErrors.LINK_REQUIRED)
          .max(150, contactsValidationErrors.LINK_TOO_LONG)
      })
    )
    .max(12, contactsValidationErrors.SOCIAL_NETWORKS_LIMIT_REACHED)
    .superRefine((socialNetworks, ctx) => {
      socialNetworks.forEach(({ link }, index) => {
        const isDuplicate = socialNetworks.some((item, otherIndex) => otherIndex !== index && item.link === link);

        if (isDuplicate) {
          ctx.addIssue({
            code: 'custom',
            message: contactsValidationErrors.DUPLICATE_SOCIAL_NETWORK_LINK,
            path: [index, 'link']
          });
        }
      });
    })
});
