import { useState } from "react";
import type { FormEvent } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "../../../components/Button";
import { useAddPaymentMethodMutation } from "../../../services/paymentApi";
import toast from "react-hot-toast";
import type Stripe from "@stripe/stripe-js";

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export function StripePaymentForm({ onSuccess, onCancel }: Props) {
  const stripe = useStripe();
  const [addCard] = useAddPaymentMethodMutation();
  const elements = useElements();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [consent, setConsent] = useState(false);
  const [isReady, setIsReady] = useState(false);

  async function handleAddCard(
    paymentMethodId: string | Stripe.PaymentMethod | null,
    setupIntentId: string,
  ) {
    try {
      console.log("inside the handleADDCARD");
      if (paymentMethodId && typeof paymentMethodId === "string") {
        const response = await addCard({
          paymentMethodId,
          setupIntentId,
        }).unwrap();
        toast.success(response?.message || "Saved Successfully");
      } else {
        console.log("typeof", typeof paymentMethodId);
      }
    } catch (error) {
      setError("Add Card Api reutrn error");
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements || !consent || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    setStatus("");

    try {
      const result = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: window.location.origin + window.location.pathname,
        },
        redirect: "if_required",
      });

      if (result.error) {
        setError(result.error.message || "Unable to save payment method.");

        return;
      }

      const setupIntent = result.setupIntent;

      switch (setupIntent?.status) {
        case "succeeded":
          console.log("SetupIntent ID:", setupIntent.id);
          console.log("PaymentMethod:", setupIntent.payment_method);
          console.log("Status:", setupIntent.status);
          await handleAddCard(setupIntent.payment_method, setupIntent.id);
          onSuccess();
          break;

        case "processing":
          setStatus("Your payment method is being processed.");
          break;

        case "requires_action":
          setStatus(
            "Additional verification is required to save your payment method.",
          );
          break;

        default:
          setStatus("Payment method setup is pending.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <PaymentElement
        options={{
          layout: "tabs",
        }}
        onReady={() => setIsReady(true)}
      />

      <label className="flex items-start gap-3 text-sm text-stone-600">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 accent-[#9A5635]"
        />

        <span>
          I agree to save this payment method for future payments in accordance
          with the payment terms.
        </span>
      </label>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
          {error}
        </div>
      )}

      {status && (
        <div className="bg-amber-50 text-amber-700 text-sm p-3 rounded-lg">
          {status}
        </div>
      )}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={
            !stripe || !elements || !isReady || !consent || isSubmitting
          }
          className="flex-1"
        >
          {isSubmitting ? "Saving..." : "Save payment method"}
        </Button>
      </div>
    </form>
  );
}
