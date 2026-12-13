import z from "zod";

export const ChangeMobileSchema = z.object({
  mobileNumber: z
    .string()
    .trim()
    .regex(/^\d{6,15}$/, "Enter a valid mobile number")
    .min(6, "Mobile number must contain at least 6 digits")
    .max(15, "Mobile number cannot exceed 15 digits"),

  countryCode: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{0,2}$/, "Invalid country code"),
});

export type ChangeMobileValue = z.infer<typeof ChangeMobileSchema>;
