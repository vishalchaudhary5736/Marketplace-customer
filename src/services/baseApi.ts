import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../app/store";
import { removeCredentials, setAccessToken } from "../app/authSlice";
import { Mutex } from "async-mutex";
import type { ApiResponse } from "../types/auth";
const mutex = new Mutex();

const publicEndpoints = [
  "login",
  "signup",
  "resendOtp",
  "verifyOtp",
  "forgotPassword",
  "resetPassword",
];

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState, endpoint }) => {
    const accessToken = (getState() as RootState).auth.accessToken;

    if (accessToken && !publicEndpoints.includes(endpoint)) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  },
});

const baseQuery: typeof rawBaseQuery = async (args, api, extraOptions) => {
  await mutex.waitForUnlock();
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && !publicEndpoints.includes(api.endpoint)) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const refreshResult = await rawBaseQuery(
          {
            url: "/auth/refresh",
            method: "POST",
          },
          api,
          extraOptions,
        );

        if (refreshResult.data) {
          const { accessToken } = (
            refreshResult.data as ApiResponse<{ accessToken: string }>
          ).data;
          api.dispatch(setAccessToken(accessToken));
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          api.dispatch(removeCredentials());
          api.dispatch(baseApi.util.resetApiState());
        }
      } finally {
        release();
      }
    }
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["User", "PaymentMethod", "Address", "EmailChange"],
  endpoints: () => ({}),
});
