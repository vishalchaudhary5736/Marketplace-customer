export const PaymentMethodType = {
  CARD: "CARD",
  ACH: "US_BANK_ACCOUNT",
} as const;

export const PaymentMethodStatus = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  FAILED: "FAILED",
  REMOVED: "REMOVED",
} as const;

export type PaymentMethodType =
  (typeof PaymentMethodType)[keyof typeof PaymentMethodType];

export type PaymentMethodStatus =
  (typeof PaymentMethodStatus)[keyof typeof PaymentMethodStatus];

export interface SetupIntentRequest {
  paymentMethodType: PaymentMethodType;
}

export interface CardListResponse {
  success: boolean;
  message: string;
  data: CardDataType[];
}

export interface CardDataType {
  id: string;
  userId: string;
  stripePaymentMethodId: string;
  stripeCustomerId: string;
  stripeSetupIntentId: string;
  type: PaymentMethodType;
  status: PaymentMethodStatus;
  isDefault: boolean;
  last4: number;
  holderName?: string | null;
  fingerprint: string;
  brand?: string | null;
  expMonth: 3;
  expYear: 2029;
  funding?: string | null;
  billingCountry?: string | null;
  bankName?: string | null;
  accountType?: string | null;
  accountHolderType?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AddCardRequest {
  paymentMethodId: string;
  setupIntentId: string;
}

export interface SetupIntentResponse {
  success: boolean;
  message: string;
  data: {
    setupIntentId: string;
    clientSecret: string;
    paymentMethodType: PaymentMethodType;
  };
}

export interface CardList {
  id: string;
  userId: string;
  stripePaymentMethodId: string;
  stripeCustomerId: string;
  stripeSetupIntentId: string;

  type: PaymentMethodType;
  status: PaymentMethodStatus;
  isDefault: boolean;

  last4?: string | null;
  holderName?: string | null;
  fingerprint: string;

  brand?: string;
  expMonth?: number;
  expYear?: number;
  funding?: string;
  billingCountry?: string;

  bankName?: string;
  accountType?: string;
  accountHolderType?: string;
  createdAt?: string;
  updatedAt?: string;
}

import Visa from "../assets/Visa.png";
import MasterCard from "../assets/MasterCard.png";
import AmericanExpress from "../assets/american-express.png";

export const cardBrandImages: Record<string, string> = {
  visa: Visa,
  mastercard: MasterCard,
  amex: AmericanExpress,
};

export const cardBrandNames: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  diners: "Diners Club",
  jcb: "JCB",
  unionpay: "UnionPay",
};
