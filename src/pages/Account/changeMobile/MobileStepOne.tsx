import { ChevronDown, Phone } from "lucide-react";
import { COUNTRY_CODES } from "../../../constants/countryCodes";
import { type ReactNode } from "react";
import { Button } from "../../../components/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChangeMobileSchema,
  type ChangeMobileValue,
} from "../../../schemas/change-mobile.schema";
import { useMobileChangeMutation } from "../../../services/userApi";
import toast from "react-hot-toast";
import type { MODAL_STEPS } from "../../../types/constantsType";

type MobileStepOneProps = {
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

export function MobileStepOne({ handleModalSteps }: MobileStepOneProps) {
  const [mobileChange, { isLoading: isEmailChangeSubmitting }] =
    useMobileChangeMutation();
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ChangeMobileValue>({
    resolver: zodResolver(ChangeMobileSchema),
    mode: "onChange",
    defaultValues: {
      mobileNumber: "",
      countryCode: COUNTRY_CODES[0].code,
    },
  });

  async function onSubmit(value: ChangeMobileValue) {
    console.log("Change phone", value);
    try {
      const response = await mobileChange(value).unwrap();
      toast.success(response.message);
      const title = "Verify your phone";
      const subTitle = (
        <>
          Enter the 6-digit code sent by SMS to{" "}
          <span className="font-bold text-[rgb(28,25,23)]">
            {value.countryCode} {value.mobileNumber}
          </span>
        </>
      );
      const mobileChanges = {
        mobileNumber: value.mobileNumber,
        countryCode: value.countryCode,
      };

      handleModalSteps(
        {
          currentStep: 2,
          lastStep: 2,
          nextStep: 0,
        },
        title,
        subTitle,
        "",
        mobileChanges,
      );
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error?.data?.message || "Something went Wrong");
      reset();
    }
  }

  // async function handleAddPhone() {}

  return (
    <>
      <div>
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex items-center h-12 border border-gray-200 rounded-lg">
            <div className="relative flex items-center h-full border-r border-line bg-stone-50 ">
              <select
                aria-label="Country code"
                autoComplete="tel-country-code"
                {...register("countryCode")}
                className="h-full cursor-pointer appearance-none bg-transparent pl-3 pr-8 text-[15px] font-medium text-stone-900 outline-none"
              >
                {COUNTRY_CODES.map((item) => (
                  <option key={item.id} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                width={16}
                height={16}
                className="pointer-events-none absolute right-2.5 text-muted"
              />
            </div>
            <div className="flex-1 h-full flex items-center gap-2">
              <Phone
                width={17}
                height={17}
                className="ml-2 text-muted group-focus-within:text-brand"
              />
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                minLength={10}
                pattern="[0-9]{10}"
                required
                placeholder="79XXXXXXXX"
                {...register("mobileNumber", {
                  onChange: (e) => {
                    e.target.value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 15);
                  },
                })}
                className=" h-full w-full outline-none"
              />
            </div>
          </div>
          {errors.countryCode && (
            <p className="text-sm text-red-500">{errors.countryCode.message}</p>
          )}

          {errors.mobileNumber && (
            <p className="text-sm text-red-500">
              {errors.mobileNumber.message}
            </p>
          )}
          <Button disabled={!isValid || isSubmitting} type="submit">
            {isEmailChangeSubmitting ? "Adding..." : "Add phone number"}
          </Button>
        </form>
      </div>
    </>
  );
}
