import { endpointRepositoryHandler } from '../helpers';
import type { FaqItem } from '~/domain/entities/Faq';

const endpointHandler = endpointRepositoryHandler('faqRepository');

export const FaqQuery = {
  faqItems: endpointHandler<Record<string, never>, FaqItem[]>(async ({ repo }) => repo.findFaqItems())
};
