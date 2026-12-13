import type { ReactNode } from "react";

export type orderTypes = {
  id: string;
  orderId: string;
  date: string;
  items: string;
  status: string;
  total: number;
};

export type OrderStatusTypes = {
  value: string;
  label: string;
  count: number;
};

export type SELECT_TYPE = {
  label: string;
  value: string;
};

export type GENDER_TYPE = {
  label: string;
  value: string;
};

export type PLACE_SUGGESTION = {
  placePrediction: {
    placeId: string;
    text: {
      text: string;
    };
  };
};

export type ADDRESS_COMPONENT = {
  languageCode: string;
  longText: string;
  shortText: string;
  types: string[];
};

export type PLACES_RESPONSE = {
  addressComponents: ADDRESS_COMPONENT[];
  formattedAddress: string;
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
};

export type extractAddressType = {
  city: string;
  state: string;
  country: string;
  pincode: string;
  latitude: number;
  longitude: number;
  addressLine1: string;
};

export type ADDRESS_VALUE_TYPES = "HOME" | "WORK" | "OTHER";

export type ADDRESS_TYPES = {
  label: string;
  value: ADDRESS_VALUE_TYPES;
};

export type MODAL_STEPS = {
  currentStep: number;
  lastStep: number;
  nextStep: number;
};

export type OTP_TYPE = {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export type handleModalStepsType = {
  handleModalSteps: (
    value: MODAL_STEPS,
    title: string,
    subTitle: ReactNode,
    newEmail?: string,
    newMobile?: {
      mobileNumber: string;
      countryCode: string;
    },
  ) => void;
};
