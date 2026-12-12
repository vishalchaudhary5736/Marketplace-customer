export type FileMeta = {
  fileId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
};
export type PresignedUrlPayload = {
  files: FileMeta[];
  folder: string;
};

export type PresignedUrlResponse = {
  success: boolean;
  message: string;
  data: { uploadUrls: { fileId: string; key: string; uploadUrl: string }[] };
};

export type updateProfilePayload = {
  firstName: string;
  lastName?: string;
  dob: string | null;
  gender: string;
  avatarUrl: string | null;
};

import type { ADDRESS_VALUE_TYPES } from "./constantsType";

export type addAddressPayload = {
  id?: string;
  name: string;
  countryCode: string;
  mobileNumber: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
  addressLine1: string;
  addressLine2: string;
  landmark?: string;
  addressType: ADDRESS_VALUE_TYPES;
  latitude: number;
  location?: string;
  longitude: number;
  isDefault: boolean;
};

export type addAddressResponse = {
  success: boolean;
  message: string;
};

export type AddressesResponse = {
  success: boolean;
  message: string;
  data: addAddressPayload[];
};

export type EmailChangeStatusResponse = {
  success: boolean;
  data: {
    pending: boolean;
    newEmail?: string;
    expiresIn?: number;
    durationType?: string;
  };
};

export type EmailChangePayload = {
  email: string;
  newEmail: string;
  password: string;
};

export const OTP_TYPE = {
  MOBILE: "MOBILE",
  EMAIL: "EMAIL",
} as const;

export type OTP_TYPE_VALUE = (typeof OTP_TYPE)[keyof typeof OTP_TYPE];

export type VerifyChangeResponse = {
  success: boolean;
  message: string;
};

export type VerifyChangePayload = {
  email: string;
  mobileNumber?: string;
  countryCode?: string;
  otpType: OTP_TYPE_VALUE;
  otp: string;
};
