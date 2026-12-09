import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { SpaceArticle, SpaceArticlesResponse } from './types';

export const spaceApi = createApi({
  reducerPath: 'spaceApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  tagTypes: ['Article'],
  endpoints: (builder) => ({
    getArticles: builder.query<SpaceArticle[], number | void>({
      query: (limit = 20) => `/articles/?limit=${limit ?? 20}`,
      transformResponse: (response: SpaceArticlesResponse) => response.results ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Article' as const, id })),
              { type: 'Article', id: 'LIST' },
            ]
          : [{ type: 'Article', id: 'LIST' }],
    }),
  }),
});

export const { useGetArticlesQuery } = spaceApi;
