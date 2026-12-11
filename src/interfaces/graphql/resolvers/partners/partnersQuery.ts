import { endpointRepositoryHandler } from '../helpers';
import type { PartnerItem } from '~/domain/entities/Partner';

const endpointHandler = endpointRepositoryHandler('partnerRepository');

export const PartnersQuery = {
  partnerItems: endpointHandler<Record<string, never>, PartnerItem[]>(async ({ repo }) => repo.findPartnerItems())
};
