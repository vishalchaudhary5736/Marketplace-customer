import type { StripeElementsOptions } from "@stripe/stripe-js";
import { PaymentMethodType } from "../../../types/paymentTypes";
import { Elements } from "@stripe/react-stripe-js";
import { stripePromise } from "../../../config/stripe";
import { Lock, X } from "lucide-react";
import { StripePaymentForm } from "./StripePaymentForm";

interface Props {
  clientSecret: string;
  paymentMethodType: PaymentMethodType;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddPaymentMethodModal({
  clientSecret,
  paymentMethodType,
  onClose,
  onSuccess,
}: Props) {
  const isCard = paymentMethodType === PaymentMethodType.CARD;

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: "stripe",
      variables: {
        colorPrimary: "#9A5635",
        colorBackground: "#FFFFFF",
        colorText: "#1C1917",
        colorDanger: "#DC2626",
        borderRadius: "10px",
        fontFamily: "Arial, sans-serif",
        spacingUnit: "4px",
      },
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-start p-6 border-b border-stone-200">
          <div>
            <h2
              id="payment-modal-title"
              className="text-xl font-semibold text-stone-900"
            >
              {isCard ? "Add payment card" : "Add bank account"}
            </h2>

            <p className="text-sm text-stone-500 mt-1">
              {isCard
                ? "Save your credit or debit card securely."
                : "Connect your US checking or savings account."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment form"
            className="cursor-pointer text-stone-500 hover:text-stone-900"
          >
            <X size={22} />
          </button>
        </div>

        {/* Stripe Form */}
        <div className="p-6">
          <Elements key={clientSecret} stripe={stripePromise} options={options}>
            <StripePaymentForm onSuccess={onSuccess} onCancel={onClose} />
          </Elements>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-center gap-2 border-t border-stone-200 p-4">
          <Lock size={15} className="text-stone-500" />

          <p className="text-xs text-stone-500">
            Your payment information is securely handled by Stripe.
          </p>
        </div>
      </div>
    </div>
  );
}
