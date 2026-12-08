import { GraphQLError } from 'graphql';
import { ZodError } from 'zod';

import { endpointRepositoryHandler } from '../helpers';
import type { FaqItem } from '~/domain/entities/Faq';
import type { FaqItemInput } from '~/domain/repositories/faqRepository';
import { zFaqItemsSchema } from '~/validators/faq.schema';

type UpdateFaqItemsArgs = {
  items: FaqItemInput[];
};

const endpointHandler = endpointRepositoryHandler('faqRepository');

const validateItems = (items: FaqItemInput[]): FaqItemInput[] => {
  try {
    return zFaqItemsSchema.parse(items);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new GraphQLError('Invalid FAQ input', {
        extensions: {
          code: 'FAQ_VALIDATION_ERROR',
          issues: error.issues
        }
      });
    }

    throw error;
  }
};

export const FaqMutation = {
  updateFaqItems: endpointHandler<UpdateFaqItemsArgs, FaqItem[]>(async ({ args: { items }, repo }) => {
    const validatedItems = validateItems(items);

    return repo.updateFaqItems(validatedItems);
  })
};
