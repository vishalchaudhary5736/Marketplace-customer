import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { MODAL_STEPS } from "../types/constantsType";

type ModalProps = {
  title: string;
  subTitle: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  isItStepForm?: boolean;
  steps?: MODAL_STEPS;
};
export function Modal({
  title,
  subTitle,
  isOpen,
  onClose,
  children,
  isItStepForm,
  steps,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);
  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-full max-w-lg rounded-xl bg-white  p-6 shadow-lg"
    >
      <div className="mb-6 flex items-start justify-between">
        <div className="flex flex-col gap-1">
          {isItStepForm && (
            <h1 className="text-brand">
              STEP {steps?.currentStep} OF {steps?.lastStep}
            </h1>
          )}
          <h2 className="text-xl font-semibold text-[24px] text-[rgb(28,25,23)]">
            {title}
          </h2>
          <p className="text-[16px] text-[rgb(87,83,78)]">{subTitle}</p>
        </div>
        <button type="button" onClick={() => onClose()}>
          <X size={24} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
