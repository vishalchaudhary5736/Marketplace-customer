import type {
  AddCardRequest,
  CardListResponse,
  SetupIntentRequest,
  SetupIntentResponse,
} from "../types/paymentTypes";
import { baseApi } from "./baseApi";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    setupIntent: builder.mutation<SetupIntentResponse, SetupIntentRequest>({
      query: (body) => ({ method: "POST", url: "/payment/setup-intent", body }),
    }),
    addPaymentMethod: builder.mutation<any, AddCardRequest>({
      query: (body) => ({
        method: "POST",
        url: "/payment/add-payment-method",
        body,
      }),
      invalidatesTags: (result, error) =>
        result?.success && !error ? ["PaymentMethod"] : [],
    }),
    paymentMethodList: builder.query<CardListResponse, SetupIntentRequest>({
      query: (params) => ({
        method: "GET",
        url: "/payment/payment-method-list",
        params,
      }),
      providesTags: ["PaymentMethod"],
    }),
    removePaymentMethod: builder.mutation<
      { success: boolean; message: string },
      { id: string }
    >({
      query: (body) => ({
        method: "POST",
        url: "/payment/remove-payment-method",
        body,
      }),
      invalidatesTags: (result, error) =>
        result?.success && !error ? ["PaymentMethod"] : [],
    }),
    setDefaultPaymentMethod: builder.mutation<
      { success: boolean; message: string },
      { id: string }
    >({
      query: (body) => ({
        method: "PATCH",
        url: "/payment/set-default-payment",
        body,
      }),
      invalidatesTags: (result, error) =>
        result?.success && !error ? ["PaymentMethod"] : [],
    }),
  }),
});

export const {
  useSetupIntentMutation,
  useAddPaymentMethodMutation,
  usePaymentMethodListQuery,
  useRemovePaymentMethodMutation,
  useSetDefaultPaymentMethodMutation,
} = paymentApi;
