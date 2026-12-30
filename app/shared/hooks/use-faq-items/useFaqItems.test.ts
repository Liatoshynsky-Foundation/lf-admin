import { renderHook } from '@testing-library/react';

import { normalizeFaqItems, useFaqItems } from './useFaqItems';
import { useGetFaqItemsQuery } from '~/types/graphql/generated/graphql';

jest.mock('~/types/graphql/generated/graphql', () => ({
  useGetFaqItemsQuery: jest.fn()
}));

const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Answer' }] }] };

describe('normalizeFaqItems', () => {
  it('returns null when there is no data', () => {
    expect(normalizeFaqItems(undefined)).toBeNull();
  });

  it('keeps the saved order and fills missing answers with null', () => {
    expect(
      normalizeFaqItems([
        { id: '2', question: { uk: 'Б', en: 'B' }, answer: { uk: doc, en: null } },
        { id: '1', question: { uk: 'А', en: '' }, answer: { uk: undefined, en: doc } }
      ])
    ).toEqual([
      { id: '2', question: { uk: 'Б', en: 'B' }, answer: { uk: doc, en: null } },
      { id: '1', question: { uk: 'А', en: '' }, answer: { uk: null, en: doc } }
    ]);
  });
});

describe('useFaqItems', () => {
  it('returns an empty list for a successful response with no records', () => {
    (useGetFaqItemsQuery as jest.Mock).mockReturnValue({ data: { faqItems: [] }, loading: false, error: undefined });

    const { result } = renderHook(() => useFaqItems());

    expect(result.current.items).toEqual([]);
  });

  it('returns null items while loading and when the request fails', () => {
    (useGetFaqItemsQuery as jest.Mock).mockReturnValue({ data: undefined, loading: false, error: new Error('fail') });

    const { result } = renderHook(() => useFaqItems());

    expect(result.current.items).toBeNull();
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('always requests fresh data from the server', () => {
    (useGetFaqItemsQuery as jest.Mock).mockReturnValue({ data: undefined, loading: true, error: undefined });

    renderHook(() => useFaqItems());

    expect(useGetFaqItemsQuery).toHaveBeenCalledWith({ fetchPolicy: 'network-only', notifyOnNetworkStatusChange: true });
  });
});
