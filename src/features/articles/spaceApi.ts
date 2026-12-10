import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { FeedKind, SpaceArticle, SpaceArticlesResponse } from './types';

export interface ArticlesQueryParams {
  feedType?: FeedKind;
  limit?: number;
  offset?: number;
  search?: string;
  newsSite?: string;
}

export interface ArticlesPage {
  results: SpaceArticle[];
  hasMore: boolean;
}

export type ArticleByIdArg = number | { id: number; feedType?: FeedKind };

export const spaceApi = createApi({
  reducerPath: 'spaceApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  tagTypes: ['Article'],
  endpoints: (builder) => ({
    getArticles: builder.query<ArticlesPage, ArticlesQueryParams | void>({
      query: (params) => {
        const feedType = params?.feedType ?? 'articles';
        const limit = params?.limit ?? 20;
        const offset = params?.offset ?? 0;
        const search = params?.search?.trim();
        const newsSite = params?.newsSite?.trim();

        const queryParts = [`limit=${limit}`, `offset=${offset}`];
        if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
        if (newsSite && newsSite !== 'All') {
          queryParts.push(`news_site=${encodeURIComponent(newsSite)}`);
        }
        return `/${feedType}/?${queryParts.join('&')}`;
      },
      transformResponse: (response: SpaceArticlesResponse): ArticlesPage => ({
        results: response.results ?? [],
        hasMore: Boolean(response.next),
      }),
      serializeQueryArgs: ({ queryArgs }) => {
        const feed = queryArgs?.feedType ?? 'articles';
        const site = queryArgs?.newsSite?.trim().toLowerCase() ?? 'all';
        const search = queryArgs?.search?.trim().toLowerCase() ?? '';
        return `${feed}|${site}|${search}`;
      },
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
        currentArg?.limit !== previousArg?.limit ||
        currentArg?.feedType !== previousArg?.feedType ||
        currentArg?.newsSite !== previousArg?.newsSite,
      providesTags: (result) =>
        result
          ? [
              ...result.results.map(({ id }) => ({ type: 'Article' as const, id })),
              { type: 'Article', id: 'LIST' },
            ]
          : [{ type: 'Article', id: 'LIST' }],
    }),
    getArticleById: builder.query<SpaceArticle, ArticleByIdArg>({
      query: (arg) => {
        const id = typeof arg === 'number' ? arg : arg.id;
        const feedType = typeof arg === 'number' ? 'articles' : (arg.feedType ?? 'articles');
        return `/${feedType}/${id}/`;
      },
      providesTags: (_result, _error, arg) => {
        const id = typeof arg === 'number' ? arg : arg.id;
        return [{ type: 'Article', id }];
      },
    }),
  }),
});

export const { useGetArticlesQuery, useGetArticleByIdQuery } = spaceApi;
