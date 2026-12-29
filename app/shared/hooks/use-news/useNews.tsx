'use client';

import { useCallback, useRef } from 'react';

import { buildStatusUpdater } from '../buildStatusUpdater';
import { newsErrors } from '~/constants/errors';
import { safeMutate } from '~/lib/utils/safeMutate';
import {
  AllNewsDocument,
  type CreateNewsInput,
  type CreateNewsMutation,
  type CreateNewsMutationVariables,
  type DeleteNewsMutationVariables,
  NewsFiltersInput,
  NewsStatus,
  type UpdateNewsCoverImageAltMutation,
  type UpdateNewsCoverImageAltMutationVariables,
  type UpdateNewsMutation,
  type UpdateNewsMutationVariables,
  useAllNewsQuery,
  useCreateNewsMutation,
  useDeleteNewsMutation,
  useIncrementNewsViewsMutation,
  useNewsByIdQuery,
  useNewsCountQuery,
  usePaginatedNewsQuery,
  usePublishedNewsQuery,
  useUpdateNewsCoverImageAltMutation,
  useUpdateNewsMutation
} from '~/types/graphql/generated/graphql';

type QueryHookOptions = Readonly<{
  skip?: boolean;
}>;

export const useNewsById = (id: string, options: QueryHookOptions = {}) =>
  useNewsByIdQuery({ variables: { id }, fetchPolicy: 'network-only', skip: options.skip || !id });

export const useAllNews = (filters?: NewsFiltersInput, options: QueryHookOptions = {}) =>
  useAllNewsQuery({ variables: { filters }, fetchPolicy: 'network-only', skip: options.skip, notifyOnNetworkStatusChange: true });

export const usePublishedNews = (filters?: NewsFiltersInput, options: QueryHookOptions = {}) =>
  usePublishedNewsQuery({ variables: { filters }, fetchPolicy: 'cache-first', skip: options.skip });

export const usePaginatedNews = (page = 1, limit = 10, filters?: NewsFiltersInput) =>
  usePaginatedNewsQuery({ variables: { page, limit, filters }, fetchPolicy: 'network-only' });

export const useNewsCount = (status?: NewsStatus) => useNewsCountQuery({ variables: { status } });

export const useCreateNews = () => {
  const [mutate, meta] = useCreateNewsMutation();
  const createNews = useCallback(
    async (news: CreateNewsInput) =>
      safeMutate<CreateNewsMutation, CreateNewsMutationVariables>(
        mutate,
        { input: news },
        newsErrors.NETWORK_ERROR_CREATE,
        newsErrors.FAILED_TO_CREATE
      ),
    [mutate]
  );
  return [createNews, meta] as const;
};

export const useUpdateNews = () => {
  const [mutate, meta] = useUpdateNewsMutation();
  const updateNews = useCallback(
    async (variables: UpdateNewsMutationVariables) =>
      safeMutate<UpdateNewsMutation, UpdateNewsMutationVariables>(
        mutate,
        variables,
        newsErrors.NETWORK_ERROR_UPDATE,
        newsErrors.FAILED_TO_UPDATE
      ),
    [mutate]
  );
  return [updateNews, meta] as const;
};

export const useUpdateNewsCoverImageAlt = () => {
  const [mutate, { loading, error }] = useUpdateNewsCoverImageAltMutation();
  const sequenceRef = useRef(0);

  const save = useCallback(
    async (id: string, alt: UpdateNewsCoverImageAltMutationVariables['input']['alt']) => {
      const sequence = ++sequenceRef.current;

      try {
        const result = await safeMutate<
          UpdateNewsCoverImageAltMutation,
          UpdateNewsCoverImageAltMutationVariables
        >(
          mutate,
          { id, input: { alt } },
          newsErrors.NETWORK_ERROR_UPDATE,
          newsErrors.FAILED_TO_UPDATE
        );

        return sequence === sequenceRef.current ? result : undefined;
      } catch (saveError) {
        if (sequence === sequenceRef.current) {
          throw saveError;
        }
        return undefined;
      }
    },
    [mutate]
  );

  return [save, { loading, error }] as const;
};

export const useUpdateNewsStatus = () => {
  const [mutate, { loading, data, error }] = useUpdateNewsMutation();
  const status = data?.updateNews.status; // Placeholder for current status

  const makeStatusUpdater = useCallback(
    (status: NewsStatus) => buildStatusUpdater(mutate, NewsStatus.Published)(status),
    [mutate]
  );

  return [
    {
      publish: makeStatusUpdater(NewsStatus.Published),
      unpublish: makeStatusUpdater(NewsStatus.Draft),
      archive: makeStatusUpdater(NewsStatus.Archived),
      hide: makeStatusUpdater(NewsStatus.Hidden)
    },
    { status, loading, error }
  ] as const;
};

export const useDeleteNews = () => {
  const [mutate, meta] = useDeleteNewsMutation({
    refetchQueries: [AllNewsDocument],
    awaitRefetchQueries: true
  });
  const deleteNews = useCallback(
    async (variables: DeleteNewsMutationVariables) =>
      safeMutate(mutate, variables, newsErrors.NETWORK_ERROR_DELETE, newsErrors.FAILED_TO_DELETE),
    [mutate]
  );
  return [deleteNews, meta] as const;
};

export const useIncrementNewsViews = () => {
  const [mutate, meta] = useIncrementNewsViewsMutation();
  const incrementViews = useCallback(async (id: string) => mutate({ variables: { id } }), [mutate]);
  return [incrementViews, meta] as const;
};
