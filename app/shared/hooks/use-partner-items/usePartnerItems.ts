import { useMemo } from 'react';

import type { PartnerLocale } from '~/constants/partners';
import { type GetPartnerItemsQuery, useGetPartnerItemsQuery } from '~/types/graphql/generated/graphql';

export type PartnerRecord = {
  id: string;
  logo: string;
  alt: Record<PartnerLocale, string>;
  url: string;
};

export const normalizePartnerItems = (
  items: GetPartnerItemsQuery['partnerItems'] | undefined
): PartnerRecord[] | null => {
  if (!items) return null;

  return items.map(({ id, logo, alt, url }) => ({
    id,
    logo: logo ?? '',
    alt: { uk: alt?.uk ?? '', en: alt?.en ?? '' },
    url: url ?? ''
  }));
};

export const usePartnerItems = () => {
  const { data, loading, error, refetch } = useGetPartnerItemsQuery({ fetchPolicy: 'network-only', notifyOnNetworkStatusChange: true });
  const items = useMemo(() => normalizePartnerItems(data?.partnerItems), [data]);

  return {
    items,
    loading,
    error,
    refetch
  };
};
