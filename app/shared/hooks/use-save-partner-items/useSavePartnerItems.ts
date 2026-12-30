import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';
import { useUpdatePartnerItemsMutation } from '~/types/graphql/generated/graphql';

export const useSavePartnerItems = () => {
  const [mutate] = useUpdatePartnerItemsMutation();

  const savePartnerItems = async (items: PartnerRecord[]) => {
    const result = await mutate({
      variables: {
        items: items.map(({ id, logo, alt, url }) => ({ id, logo, alt, url }))
      }
    });

    if (result.errors?.length || !result.data) {
      throw new Error(result.errors?.[0]?.message ?? 'Partner save returned no data');
    }

    return result.data.updatePartnerItems.map(({ id, logo, alt, url }) => ({
      id,
      logo,
      alt: { uk: alt.uk ?? '', en: alt.en ?? '' },
      url
    }));
  };

  return { savePartnerItems };
};
