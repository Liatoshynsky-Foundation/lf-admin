import type { JSONContent } from '@tiptap/react';
import { useMemo } from 'react';

import type { FaqLocale } from '~/constants/faq';
import { type GetFaqItemsQuery, useGetFaqItemsQuery } from '~/types/graphql/generated/graphql';

export type FaqRecord = {
  id: string;
  question: Record<FaqLocale, string>;
  answer: Record<FaqLocale, JSONContent | null>;
};

export const normalizeFaqItems = (items: GetFaqItemsQuery['faqItems'] | undefined): FaqRecord[] | null => {
  if (!items) return null;

  return items.map(({ id, question, answer }) => ({
    id,
    question: { uk: question.uk ?? '', en: question.en ?? '' },
    answer: { uk: answer.uk ?? null, en: answer.en ?? null }
  }));
};

export const useFaqItems = () => {
  const { data, loading, error, refetch } = useGetFaqItemsQuery({ fetchPolicy: 'network-only', notifyOnNetworkStatusChange: true });
  const items = useMemo(() => normalizeFaqItems(data?.faqItems), [data]);

  return {
    items,
    loading,
    error, 
    refetch
  };
};
