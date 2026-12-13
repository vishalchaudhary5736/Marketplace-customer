import { setUserDetail } from "../app/authSlice";
import type { AddAddressFormValues } from "../schemas/address.schema";
import type { ApiResponse, User } from "../types/auth";
import type {
  addAddressPayload,
  addAddressResponse,
  AddressesResponse,
  EmailChangePayload,
  EmailChangeStatusResponse,
  MobileChangePayload,
  PresignedUrlPayload,
  PresignedUrlResponse,
  SendOtp,
  updateProfilePayload,
  VerifyChangePayload,
  VerifyChangeResponse,
} from "../types/userTypes";
import { baseApi } from "./baseApi";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    me: builder.query<User, void>({
      query: () => "/users/me",
      transformResponse: (res: ApiResponse<{ userDetail: User }>) =>
        res.data.userDetail,
      providesTags: ["User"],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          dispatch(setUserDetail({ user: data }));
        } catch (error) {
          console.error("Failed to fetch user details", error);
        }
      },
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
    addAddress: builder.mutation<addAddressResponse, addAddressPayload>({
      query: (body) => ({
        method: "POST",
        url: "/users/add-address",
        body,
      }),
      invalidatesTags: ["Address"],
    }),
    addresses: builder.query<AddressesResponse, void>({
      query: () => ({
        method: "GET",
        url: "/users/addresses",
      }),
      providesTags: ["Address"],
    }),
    setDefaultAddress: builder.mutation<
      { success: boolean; message: string },
      { id: string }
    >({
      query: ({ id }) => ({
        method: "PATCH",
        url: `/users/set-default-address/${id}`,
      }),
      invalidatesTags: ["Address"],
    }),
    removeAddress: builder.mutation<
      { success: boolean; message: string },
      { id: string }
    >({
      query: ({ id }) => ({
        method: "DELETE",
        url: `/users/remove-address/${id}`,
      }),
      invalidatesTags: ["Address"],
    }),
    updateAddress: builder.mutation<
      { success: boolean; message: string },
      Partial<AddAddressFormValues> & { id: string }
    >({
      query: ({ id, ...body }) => ({
        method: "PATCH",
        url: `/users/update-address/${id}`,
        body,
      }),
      invalidatesTags: ["Address"],
    }),
    emailChangeStatus: builder.query<
      EmailChangeStatusResponse,
      { changesType: "MOBILE" | "EMAIL" } | void
    >({
      query: (param) => {
        return {
          method: "GET",
          url: "/users/change-status",
          params: param ?? {},
        };
      },
      providesTags: ["EmailChange"],
    }),
    emailChange: builder.mutation<
      { success: boolean; message: string },
      EmailChangePayload
    >({
      query: (body) => {
        return {
          method: "PATCH",
          url: "/users/email-change",
          body,
        };
      },
      invalidatesTags: ["EmailChange"],
    }),
    mobileChange: builder.mutation<
      { success: boolean; message: string },
      MobileChangePayload
    >({
      query: (body) => {
        return {
          method: "PATCH",
          url: "/users/mobile-change",
          body,
        };
      },
      // invalidatesTags: ["EmailChange"],
    }),
    verifyChanges: builder.mutation<VerifyChangeResponse, VerifyChangePayload>({
      query: (body) => {
        return {
          method: "PATCH",
          url: "/users/verify-changes",
          body,
        };
      },
      invalidatesTags: ["User"],
    }),
    sendOtp: builder.mutation<
      {
        success: boolean;
        message: string;
        data?: { duration: number; durationType: "minute" | "second" };
      },
      SendOtp
    >({
      query: (body) => {
        return {
          method: "POST",
          url: "/users/send-otp",
          body,
        };
      },
    }),
  }),
});

export const {
  useMeQuery,
  usePreSignedUrlMutation,
  useUpdateProfileMutation,
  useAddAddressMutation,
  useAddressesQuery,
  useSetDefaultAddressMutation,
  useRemoveAddressMutation,
  useUpdateAddressMutation,
  useEmailChangeStatusQuery,
  useLazyEmailChangeStatusQuery,
  useEmailChangeMutation,
  useMobileChangeMutation,
  useVerifyChangesMutation,
  useSendOtpMutation,
} = userApi;
