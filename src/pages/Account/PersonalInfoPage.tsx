import { Camera, Pencil } from "lucide-react";
import {
  formatDate,
  formatRemainingTTL,
  getS3Url,
  userNameExtractFirstLetter,
} from "../../utils/commonFunctions";
import { Link } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { Modal } from "../../components/Modal";
import type { MODAL_STEPS } from "../../types/constantsType";
import { EmailStep1 } from "./changeEmail/StepOne";
import { EmailStep2 } from "./changeEmail/StepSecond";
import {
  useLazyEmailChangeStatusQuery,
  useMeQuery,
  useSendOtpMutation,
} from "../../services/userApi";
import { MobileStepOne } from "./changeMobile/MobileStepOne";
import { MobileStepTwo } from "./changeMobile/MobileStepTwo";
import { OTP_PURPOSE, OTP_TYPE } from "../../types/userTypes";
import toast from "react-hot-toast";
import type { User } from "../../types/auth";
import { getApiErrorMessage } from "../../utils/apiError";
export function PersonalInfo() {
  const [title, setTitle] = useState<string>("");
  const [subTitle, setSubTitle] = useState<ReactNode>("");
  const [newEmail, setNewEmail] = useState<string>("");
  const [newMobile, setNewMobile] = useState<{
    mobileNumber: string;
    countryCode: string;
  }>({ mobileNumber: "", countryCode: "" });

  const [modalOpen, setModalOpen] = useState(false);
  const [newPhone, setNewPhone] = useState(false);
  const [verify, setVerify] = useState(false);
  const [modalType, setModalType] = useState<"MOBILE" | "EMAIL" | null>(null);
  const [steps, setSteps] = useState<MODAL_STEPS>({
    currentStep: 0,
    lastStep: 0,
    nextStep: 0,
  });
  const { data: me } = useMeQuery();

  const userIdentifier = userNameExtractFirstLetter(
    me?.firstName,
    me?.lastName,
  );

  const [
    emailChangeStatus,
    // { isLoading: isEmailChangeStatusLoading, isFetching, data, error },
  ] = useLazyEmailChangeStatusQuery();
  const [sendOtp, { isLoading: isSendOtpLoading }] = useSendOtpMutation();

  async function handleAddMobile(newPhone?: boolean) {
    try {
      if (newPhone) {
        setNewPhone(newPhone);
      }
      const response = await emailChangeStatus({
        changesType: "MOBILE",
      }).unwrap();
      console.log("Response=>", response);
      if (response.data.pending) {
        setNewMobile({
          mobileNumber: response?.data?.mobileNumber || "",
          countryCode: response?.data?.countryCode || "",
        });

        setTitle("Verify your phone");
        setSubTitle(
          <>
            Enter the 6-digit code sent by SMS to{" "}
            <span className="font-bold">
              {response?.data?.countryCode} {response?.data?.mobileNumber}
            </span>
            .
          </>,
        );
        setSteps({ currentStep: 2, lastStep: 2, nextStep: 0 });
      } else {
        setTitle(newPhone ? "Add phone number" : "Change phone number");
        setSubTitle(
          newPhone
            ? "We'll send a code to your added phone number. Please verify it."
            : "We'll send a code to your new phone number. Your old phone number will working until verified.",
        );
        setSteps({ currentStep: 1, lastStep: 2, nextStep: 2 });
      }
      setModalType("MOBILE");
      setModalOpen(true);
    } catch (error) {}
  }

  async function handleChangeEmail() {
    try {
      const response = await emailChangeStatus({
        changesType: "EMAIL",
      }).unwrap();
      console.log("Response=>", response);
      if (response.data.pending) {
        setNewEmail(response.data.newEmail ?? "");
        setTitle("Check your new inbox");
        setSubTitle(
          <>
            Enter the 6-digit code we sent to{" "}
            <span className="font-bold">{response?.data?.newEmail}</span>. It
            expires in{" "}
            {response?.data?.expiresIn
              ? formatRemainingTTL(response?.data?.expiresIn)
              : response?.data?.expiresIn}{" "}
            {response?.data?.durationType}.
          </>,
        );
        setSteps({ currentStep: 2, lastStep: 2, nextStep: 0 });
      } else {
        setTitle("Change email address");
        setSubTitle(
          "We'll send a code to your new email. Your current email keeps working until it's verified.",
        );
        setSteps({ currentStep: 1, lastStep: 2, nextStep: 2 });
      }
      setModalType("EMAIL");
      setModalOpen(true);
    } catch (error) {}
  }

  function handleModalSteps(
    value: MODAL_STEPS,
    title: string,
    subTitle: ReactNode,
    newEmail?: string,
    newMobile?: {
      mobileNumber: string;
      countryCode: string;
    },
  ) {
    setSteps(value);
    setTitle(title);
    setSubTitle(subTitle);
    if (newEmail) setNewEmail(newEmail);
    if (newMobile && Object.values(newMobile).length > 0) {
      setNewMobile({
        mobileNumber: newMobile.mobileNumber,
        countryCode: newMobile.countryCode,
      });
    }
  }

  async function handleCloseModal() {
    setModalOpen(false);
  }

  async function handleSendOtp(me: User) {
    try {
      const response = await sendOtp({
        otpType: OTP_TYPE.MOBILE,
        purpose: OTP_PURPOSE.VERIFICATION,
      }).unwrap();
      toast.success(response.message);
      handleModalSteps(
        {
          currentStep: 2,
          lastStep: 2,
          nextStep: 0,
        },
        "Verify your phone",
        <>
          Enter the 6-digit code sent by SMS to{" "}
          <span className="font-bold">
            {me?.countryCode} {me?.mobileNumber}
          </span>
          .
        </>,
        "",
        { mobileNumber: me.mobileNumber, countryCode: me.countryCode },
      );
      setVerify(true);
      setModalType("MOBILE");
      setModalOpen(true);
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(getApiErrorMessage(error));
    }
  }

  const avatar = getS3Url(me?.avatarUrl);
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col ">
          <h1 className="text-[32px] text-[rgb(28,25,23)] font-semibold">
            Personal information
          </h1>
          <p className="text-[15px] text-[rgb(87,83,78)]">
            Manage your profile and contact details
          </p>
        </div>

        <div className="flex flex-col gap-4 bg-white px-6 py-5 rounded-2xl mt-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-[rgb(28,25,23)] font-extrabold text-[20px]">
                Basic information
              </h1>
              <p className="text-[14px] text-[rgb(87,83,78)]">
                Used on your orders and invoices
              </p>
            </div>
            <div className="inline-flex items-center justify-center w-33.5 h-10 gap-2 px-4 text-brand text-[14px] bg-[#FFFFFF] border border-[#E7C3AE] rounded-[10px]">
              <Pencil className="h-4 w-4" />
              <Link
                to="/account/edit"
                className="text-sm font-semibold cursor-pointer"
              >
                Edit details
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex h-22 w-22 shrink-0 items-center justify-center rounded-full bg-[#F7E1D5]">
              {/* <User className="h-12 w-12 text-[rgb(180,68,27)]" /> */}
              {avatar ? (
                <img src={avatar} />
              ) : (
                <p className="text-[28px] text-brand">{userIdentifier}</p>
              )}

              <button
                type="button"
                className="absolute right-0 bottom-0 h-7 w-7 bg-[#2a2828] cursor-pointer rounded-full flex items-center justify-center text-white"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col text-[13px] text-[rgb(87,83,78)]">
              <span>JPG or PNG, up to 2 MB.</span>
              <span>A clear photo helps delivery partners recognise you.</span>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="grid grid-cols-[1fr_2fr] border-t text-[15px] text-[rgb(87,83,78)] border-[#F0EEEC]">
              <p className="py-2  ">Full name</p>
              <p className="py-2 text-[15px] text-[rgb(28,25,23)]">
                {me?.lastName
                  ? `${me.firstName} ${me.lastName}`
                  : me?.firstName}
              </p>
            </div>
            <div className="grid grid-cols-[1fr_2fr] text-[15px] border-t text-[rgb(87,83,78)] border-[#F0EEEC]">
              <p className="py-2 ">Email address</p>
              <div className="flex justify-between gap-2">
                <div className="py-2 text-[15px] text-[rgb(28,25,23)] inline-flex gap-2">
                  <span>{me?.email}</span>
                  {me?.isEmailVerified ? (
                    <p className="py-0.5 px-2 text-[#166534] text-[12px] bg-[#DCFCE7] rounded-[999px]">
                      Verified
                    </p>
                  ) : (
                    <button className="self-center cursor-pointer py-0.5 px-2 text-[12px] text-[#92400E] bg-[#FEF3C7] hover:bg-[#f5e5a2] rounded-full">
                      Verify now
                    </button>
                  )}
                </div>
                <button
                  className="text-[14px] underline text-brand cursor-pointer"
                  type="button"
                  onClick={() => handleChangeEmail()}
                >
                  Change
                </button>
              </div>
            </div>
            <div className="grid grid-cols-[1fr_2fr] border-t text-[15px] text-[rgb(87,83,78)] border-[#F0EEEC]">
              <p className="py-2 ">Phone number</p>
              <div className="flex justify-between gap-2">
                <div className="py-2 text-[15px] text-[rgb(28,25,23)] inline-flex gap-2">
                  {me?.countryCode ? (
                    <span className="py-2 text-[15px] text-[rgb(28,25,23)]">
                      {me.countryCode} {me.mobileNumber}
                    </span>
                  ) : (
                    <span className="py-2 font-semibold">Not added</span>
                  )}
                  {me?.countryCode &&
                    (me.isMobileVerified ? (
                      <span className="self-center py-0.5 px-2 text-[12px] text-[#166534] bg-[#DCFCE7] rounded-full">
                        Verified
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSendOtp(me)}
                        className="self-center cursor-pointer py-0.5 px-2 text-[12px] text-[#92400E] bg-[#FEF3C7] hover:bg-[#f5e5a2] rounded-full"
                      >
                        Verify now
                      </button>
                    ))}
                </div>
                {!me?.countryCode ? (
                  <button
                    type="button"
                    onClick={() => handleAddMobile(true)}
                    className="text-[14px] underline text-brand cursor-pointer"
                  >
                    Add
                  </button>
                ) : (
                  <button
                    onClick={() => handleAddMobile()}
                    className="text-[14px] underline text-brand cursor-pointer"
                  >
                    Change
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-[1fr_2fr] border-t text-[15px] text-[rgb(87,83,78)] border-[#F0EEEC]">
              <p className="py-2 ">Date of birth</p>
              {me?.dob ? (
                <p className="py-2 text-[15px] text-[rgb(28,25,23)]">
                  {formatDate(me.dob)}
                </p>
              ) : (
                <p className="py-2 text-[#8e8a8a]">Not added</p>
              )}
            </div>
            <div className="grid grid-cols-[1fr_2fr] border-t text-[15px] text-[rgb(87,83,78)] border-[#F0EEEC]">
              <p className="py-2 ">Gender</p>
              {me?.gender ? (
                <p className="py-2 text-[15px] text-[rgb(28,25,23)]">
                  {me.gender}
                </p>
              ) : (
                <p className="py-2 text-[#9b9696]">Not added</p>
              )}
            </div>
            <div className="grid grid-cols-[1fr_2fr] border-t border-[#F0EEEC] text-[rgb(87,83,78)] text-[15px] ">
              <p className="py-2 ">Registered on</p>
              <p className="py-2 text-[15px] text-[rgb(28,25,23)]">
                {formatDate(me?.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={title}
        subTitle={subTitle}
        isItStepForm={true}
        steps={steps}
      >
        {modalType === "EMAIL" && steps.currentStep === 1 && (
          <EmailStep1 handleModalSteps={handleModalSteps} />
        )}
        {modalType === "EMAIL" && steps.currentStep === 2 && (
          <EmailStep2
            newEmail={newEmail}
            handleModalSteps={handleModalSteps}
            handleCloseModal={handleCloseModal}
          />
        )}

        {modalType === "MOBILE" && steps.currentStep === 1 && (
          <MobileStepOne handleModalSteps={handleModalSteps} />
        )}
        {modalType === "MOBILE" && steps.currentStep === 2 && (
          <MobileStepTwo
            verify={verify}
            newPhone={newPhone}
            newMobile={newMobile}
            handleCloseModal={handleCloseModal}
            handleModalSteps={handleModalSteps}
          />
        )}
      </Modal>
    </>
  );
}
