import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { County, UatDTO } from "./types";
import { getAccessToken, refreshSession } from "../auth/session";

const rawQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders(headers) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", "Bearer " + token);
    return headers;
  },
});
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, options) => {
  const tokenBefore = getAccessToken();
  let result = await rawQuery(args, api, options);
  if (result.error?.status === 401) {
    try {
      if (
        (getAccessToken() && getAccessToken() !== tokenBefore) ||
        (await refreshSession())
      ) {
        result = await rawQuery(args, api, options);
      }
    } catch {
      /* Return the failed request, never retry indefinitely. */
    }
  }
  return result;
};
export type UatUpdate = Partial<
  Pick<
    UatDTO,
    "name" | "population" | "hallMail" | "petitionLink" | "slotsStatus"
  >
>;
export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Counties", "Uats"],
  endpoints: (builder) => ({
    getCounties: builder.query<County[], void>({
      query: () => "/counties",
      providesTags: ["Counties"],
    }),
    getUatsByCounty: builder.query<UatDTO[], { countyId: number }>({
      query: ({ countyId }) => "/uats?countyId=" + countyId,
      providesTags: ["Uats"],
    }),
    updateCounty: builder.mutation<County, { id: number; name: string }>({
      query: ({ id, name }) => ({
        url: "/counties/" + id,
        method: "PATCH",
        body: { name },
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["Counties"]),
    }),
    updateUat: builder.mutation<UatDTO, { id: number; changes: UatUpdate }>({
      query: ({ id, changes }) => ({
        url: "/uats/" + id,
        method: "PATCH",
        body: changes,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["Uats", "Counties"]),
    }),
  }),
});
export const {
  useGetCountiesQuery,
  useGetUatsByCountyQuery,
  useUpdateCountyMutation,
  useUpdateUatMutation,
} = apiSlice;
