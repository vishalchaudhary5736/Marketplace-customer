import type { ApiResponse, User } from "../types/auth";
import type {
  PresignedUrlPayload,
  PresignedUrlResponse,
  updateProfilePayload,
} from "../types/userTypes";
import { baseApi } from "./baseApi";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    me: builder.query<User, void>({
      query: () => "/auth/me",
      transformResponse: (res: ApiResponse<{ userDetail: User }>) =>
        res.data.userDetail,
      providesTags: ["User"],
    }),
    preSignedUrl: builder.mutation<PresignedUrlResponse, PresignedUrlPayload>({
      query: (body) => ({
        method: "POST",
        url: "/users/generate-presigned-url",
        body,
      }),
    }),
    updateProfile: builder.mutation<
      User & { message: string },
      updateProfilePayload
    >({
      query: (body) => ({
        method: "POST",
        url: "/users/update-profile",
        body,
      }),
      transformResponse: (res: ApiResponse<User>) => ({
        ...res.data,
        message: res.message,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useMeQuery, usePreSignedUrlMutation, useUpdateProfileMutation } =
  userApi;
