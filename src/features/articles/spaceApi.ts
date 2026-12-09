import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { SpaceArticle, SpaceArticlesResponse } from './types';

export interface ArticlesQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
}

export interface ArticlesPage {
  results: SpaceArticle[];
  hasMore: boolean;
}

export const spaceApi = createApi({
  reducerPath: 'spaceApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  tagTypes: ['Article'],
  endpoints: (builder) => ({
    getArticles: builder.query<ArticlesPage, ArticlesQueryParams | void>({
      query: (params) => {
        const limit = params?.limit ?? 20;
        const offset = params?.offset ?? 0;
        const search = params?.search?.trim();
        const searchPart = search ? `&search=${encodeURIComponent(search)}` : '';
        return `/articles/?limit=${limit}&offset=${offset}${searchPart}`;
      },
      transformResponse: (response: SpaceArticlesResponse): ArticlesPage => ({
        results: response.results ?? [],
        hasMore: Boolean(response.next),
      }),
      serializeQueryArgs: ({ queryArgs }) => queryArgs?.search?.trim().toLowerCase() ?? '',
      merge: (currentCache, newPage, { arg }) => {
        if ((arg?.offset ?? 0) === 0) {
          currentCache.results = newPage.results;
          currentCache.hasMore = newPage.hasMore;
          return;
        }
        const seenIds = new Set(currentCache.results.map((item) => item.id));
        for (const item of newPage.results) {
          if (!seenIds.has(item.id)) {
            currentCache.results.push(item);
          }
        }
        currentCache.hasMore = newPage.hasMore;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.offset !== previousArg?.offset ||
        currentArg?.search !== previousArg?.search ||
        currentArg?.limit !== previousArg?.limit,
      providesTags: (result) =>
        result
          ? [
              ...result.results.map(({ id }) => ({ type: 'Article' as const, id })),
              { type: 'Article', id: 'LIST' },
            ]
          : [{ type: 'Article', id: 'LIST' }],
    }),
    getArticleById: builder.query<SpaceArticle, number>({
      query: (id) => `/articles/${id}/`,
      providesTags: (_result, _error, id) => [{ type: 'Article', id }],
    }),
  }),
});

export const { useGetArticlesQuery, useGetArticleByIdQuery } = spaceApi;
