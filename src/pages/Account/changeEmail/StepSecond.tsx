import { useState } from "react";
import { OtpInput } from "../../../components/Otpinput";
import { Button } from "../../../components/Button";
import type { handleModalStepsType } from "../../../types/constantsType";
import { useVerifyChangesMutation } from "../../../services/userApi";
import { OTP_TYPE } from "../../../types/userTypes";
import toast from "react-hot-toast";

export function EmailStep2({
  newEmail,
  handleModalSteps,
  handleCloseModal,
}: handleModalStepsType & {
  newEmail: string;
  handleCloseModal: () => void;
}) {
  const [verifyChanges, { isLoading }] = useVerifyChangesMutation();
  const [otp, setOtp] = useState("");

  async function changeEmail() {
    const title = "Change email address";
    const subTitle =
      "We'll send a code to your new email. Your current email keeps working until it's verified.";

    handleModalSteps(
      {
        currentStep: 1,
        lastStep: 2,
        nextStep: 2,
      },
      title,
      subTitle,
    );
  }
  async function onSubmit() {
    try {
      const data = {
        otp: otp,
        email: newEmail,
        otpType: OTP_TYPE.EMAIL,
      };
      const response = await verifyChanges(data).unwrap();
      toast.success(response.message);

      handleCloseModal();
    } catch (error) {
      console.error("Error:", error);
    }
  }
  return (
    <>
      <div className="flex flex-col gap-4">
        <OtpInput length={6} value={otp} onChange={setOtp} />
        <div className="flex justify-between items-center">
          <p className=" text-[rgb(87,83,78)]">
            Didn't get it? Check spam, or resend in ..
          </p>
          <button
            type="button"
            onClick={() => changeEmail()}
            className="text-brand underline font-semibold cursor-pointer hover:text-[#9d3008]"
          >
            Change email
          </button>
        </div>
        <Button
          disabled={otp.length !== 6}
          type="button"
          onClick={() => onSubmit()}
        >
          {isLoading ? "Verifying..." : "Verify and update email"}
        </Button>

        <p className=" text-[rgb(87,83,78)]">
          We'll also send a notice to {newEmail} so you know the change
          happened.
        </p>
      </div>
    </>
  );
}
