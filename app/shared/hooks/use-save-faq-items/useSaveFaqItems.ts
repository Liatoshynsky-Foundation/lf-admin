import type { JSONContent } from '@tiptap/react';

import type { FaqLocale } from '~/constants/faq';
import { useUpdateFaqItemsMutation } from '~/types/graphql/generated/graphql';

export type FaqSaveItem = {
  id?: string;
  question: Record<FaqLocale, string>;
  answer: Record<FaqLocale, JSONContent | null>;
};

export const useSaveFaqItems = () => {
  const [mutate] = useUpdateFaqItemsMutation();

  const saveFaqItems = async (items: FaqSaveItem[]) => {
    const result = await mutate({ variables: { items } });

    if (result.errors?.length || !result.data) {
      throw new Error(result.errors?.[0]?.message ?? 'FAQ save returned no data');
    }

    return result.data.updateFaqItems.map(({ id, question, answer }) => ({
      id,
      question: { uk: question.uk ?? '', en: question.en ?? '' },
      answer: { uk: answer.uk ?? null, en: answer.en ?? null }
    }));
  };

  return { saveFaqItems };
};
