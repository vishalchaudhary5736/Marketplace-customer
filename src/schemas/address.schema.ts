import { z } from "zod";

export const addAddressSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(100, "Full name is too long"),

  countryCode: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{0,2}$/, "Enter a valid country code"),

  mobileNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid mobile number"),

  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid pincode"),

  city: z.string().trim().min(1, "City is required"),

  state: z.string().trim().min(1, "State is required"),

  country: z.string().trim().min(1, "Country is required"),

  addressLine1: z
    .string()
    .trim()
    .min(1, "Flat, house number or building is required")
    .max(200, "Address is too long"),

  addressLine2: z
    .string()
    .trim()
    .min(2, "Area, street or sector is required")
    .max(200, "Address is too long"),

  landmark: z.string().trim().max(150, "Landmark is too long").optional(),

  addressType: z.enum(["HOME", "WORK", "OTHER"], {
    error: "Select an address type",
  }),

  latitude: z.number(),
  longitude: z.number(),

  isDefault: z.boolean(),
});

export type AddAddressFormValues = z.infer<typeof addAddressSchema>;
