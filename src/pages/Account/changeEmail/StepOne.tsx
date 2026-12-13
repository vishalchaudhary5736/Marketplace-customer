import { useForm } from "react-hook-form";
import { TextField } from "../../../components/TextField";
import { Button } from "../../../components/Button";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChangeEmailAddressSchema,
  type ChangeEmailAddressType,
} from "../../../schemas/change-email-address";
import toast from "react-hot-toast";
import type { handleModalStepsType } from "../../../types/constantsType";
import { useEmailChangeMutation } from "../../../services/userApi";

export function EmailStep1({ handleModalSteps }: handleModalStepsType) {
  const [emailChange, { isLoading: isChangeEmailLoading }] =
    useEmailChangeMutation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangeEmailAddressType>({
    resolver: zodResolver(ChangeEmailAddressSchema),
    defaultValues: { email: "", newEmail: "", password: "" },
  });

  async function onSubmit(value: ChangeEmailAddressType) {
    try {
      console.log("Chagne Email Values", value);
      const response = await emailChange(value).unwrap();
      toast.success(response.message);
      const title = "Check your new inbox";
      const subTitle = (
        <>
          Enter the 6-digit code we sent to{" "}
          <span className="font-bold">{value.newEmail}</span>. It expires in 10
          minutes.
        </>
      );
      handleModalSteps(
        {
          currentStep: 2,
          lastStep: 2,
          nextStep: 2,
        },
        title,
        subTitle,
        value.newEmail,
      );
      // const response = await
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error?.data?.message || error);
    }
  }
  return (
    <>
      <div className="flex flex-col">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <TextField
            id="currentEmail"
            label="Current email"
            type="email"
            placeholder="john@email.com"
            {...register("email")}
            error={errors.email?.message}
          />
          <TextField
            id="newEmail"
            label="New email"
            type="email"
            placeholder="you@email.com"
            {...register("newEmail")}
            error={errors.newEmail?.message}
          />
          <TextField
            id="password"
            autoComplete="off"
            label="Current Password"
            type="password"
            placeholder="To confirm it's you"
            {...register("password")}
            error={errors.password?.message}
          />
          <div className="flex gap-4">
            <Button type="submit">
              {isSubmitting || isChangeEmailLoading
                ? "Sending..."
                : "Send verification code"}
            </Button>
            <Button variant="outline" className="w-1/3!">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
