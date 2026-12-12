import z from "zod";

export const ChangeEmailAddressSchema = z
  .object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    newEmail: z.email("Enter a valid new email").trim().toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.email !== data.newEmail, {
    message: "New email must be different from current email",
    path: ["newEmail"],
  });

export type ChangeEmailAddressType = z.infer<typeof ChangeEmailAddressSchema>;
