import { renderHook } from '@testing-library/react';

import { normalizePartnerItems, usePartnerItems } from './usePartnerItems';
import { useGetPartnerItemsQuery } from '~/types/graphql/generated/graphql';

jest.mock('~/types/graphql/generated/graphql', () => ({
  useGetPartnerItemsQuery: jest.fn()
}));

const mockQuery = useGetPartnerItemsQuery as jest.Mock;

describe('usePartnerItems', () => {
  it('requests fresh data and returns records in saved order', () => {
    mockQuery.mockReturnValue({
      data: {
        partnerItems: [
          { id: 'b', logo: 'https://cdn.example.org/b.png', alt: { uk: 'Б', en: 'B' }, url: 'https://b.org' },
          { id: 'a', logo: '', alt: { uk: '', en: '' }, url: '' }
        ]
      },
      loading: false,
      error: undefined
    });

    const { result } = renderHook(() => usePartnerItems());

    expect(mockQuery).toHaveBeenCalledWith({ fetchPolicy: 'network-only', notifyOnNetworkStatusChange: true });
    expect(result.current.items?.map(({ id }) => id)).toEqual(['b', 'a']);
    expect(result.current.items?.[1]).toEqual({ id: 'a', logo: '', alt: { uk: '', en: '' }, url: '' });
  });

  it('returns null items when the request fails', () => {
    mockQuery.mockReturnValue({ data: undefined, loading: false, error: new Error('fail') });

    const { result } = renderHook(() => usePartnerItems());

    expect(result.current.items).toBeNull();
    expect(result.current.error).toBeInstanceOf(Error);
  });
});

describe('normalizePartnerItems', () => {
  it('returns an empty list when there are no records', () => {
    expect(normalizePartnerItems([])).toEqual([]);
  });
});
