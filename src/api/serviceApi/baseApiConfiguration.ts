import { fastApiQuery } from './fastApiQuery';
import { API_URL, isFastApi } from '@/api/serviceApi/apiRouter';

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: isFastApi
    ? fastApiQuery
    : fetchBaseQuery({
        baseUrl: API_URL,
        credentials: 'include',
      }),
  tagTypes: ['Health', 'Config', 'Auth', 'Vacancies', 'Applications', 'Resumes', 'Scores'],
  endpoints: () => ({}),
});
