import { useState, type ReactNode } from "react";
import { Button } from "../../../components/Button";
import { OtpInput } from "../../../components/Otpinput";
import { useVerifyChangesMutation } from "../../../services/userApi";
import { OTP_TYPE } from "../../../types/userTypes";
import toast from "react-hot-toast";
import type { MODAL_STEPS } from "../../../types/constantsType";

type MobileStepTwoProps = {
  verify: boolean;
  newPhone: boolean;
  newMobile: { mobileNumber: string; countryCode: string };
  handleCloseModal: () => void;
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

export function MobileStepTwo({
  verify,
  newPhone,
  newMobile,
  handleCloseModal,
  handleModalSteps,
}: MobileStepTwoProps) {
  const [otp, setOtp] = useState<string>("");
  const [verifyChanges, { isLoading }] = useVerifyChangesMutation();

  async function changeMobile() {}
  async function onsubmit() {
    try {
      const data = {
        otpType: OTP_TYPE.MOBILE,
        otp: otp,
        mobileNumber: newMobile.mobileNumber,
        countryCode: newMobile.countryCode,
      };
      const response = await verifyChanges(data).unwrap();
      toast.success(response.message);
      handleCloseModal();
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  }
  return (
    <>
      <div className="flex flex-col gap-4">
        <OtpInput length={6} value={otp} onChange={setOtp} />
        <div className="flex justify-between items-center">
          <p className=" text-[rgb(87,83,78)]">
            Didn't get it? resend in 1 minute
          </p>
          {!verify && (
            <button
              type="button"
              onClick={() => changeMobile()}
              className="text-brand underline font-semibold cursor-pointer hover:text-[#9d3008]"
            >
              Change phone
            </button>
          )}
        </div>
        <Button
          disabled={otp.length !== 6}
          type="button"
          onClick={() => onsubmit()}
        >
          {isLoading
            ? "Verifying..."
            : verify
              ? "Verify phone"
              : newPhone
                ? "Verify and add phone"
                : "Verify and update phone"}
        </Button>

        <p className=" text-[rgb(87,83,78)]">
          We'll also send a notice to {} so you know the change happened.
        </p>
      </div>
    </>
  );
}
