import { GraphQLError } from 'graphql';
import { ZodError } from 'zod';

import { endpointRepositoryHandler } from '../helpers';
import type { PartnerItem } from '~/domain/entities/Partner';
import type { PartnerItemInput } from '~/domain/repositories/partnerRepository';
import { zPartnerItemsSchema } from '~/validators/partners.schema';

type UpdatePartnerItemsArgs = {
  items: unknown[];
};

const endpointHandler = endpointRepositoryHandler('partnerRepository');

const validateItems = (items: unknown[]): PartnerItemInput[] => {
  try {
    return zPartnerItemsSchema.parse(items);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new GraphQLError('Invalid partners input', {
        extensions: {
          code: 'PARTNERS_VALIDATION_ERROR',
          issues: error.issues
        }
      });
    }

    throw error;
  }
};

export const PartnersMutation = {
  updatePartnerItems: endpointHandler<UpdatePartnerItemsArgs, PartnerItem[]>(async ({ args: { items }, repo }) => {
    const validatedItems = validateItems(items);

    return repo.updatePartnerItems(validatedItems);
  })
};
