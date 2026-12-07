import { Lock, Plus } from "lucide-react";
import { Button } from "../../../components/Button";

import {
  usePaymentMethodListQuery,
  useRemovePaymentMethodMutation,
  useSetDefaultPaymentMethodMutation,
  useSetupIntentMutation,
} from "../../../services/paymentApi";

import {
  cardBrandImages,
  cardBrandNames,
  PaymentMethodType,
} from "../../../types/paymentTypes";

import { useState } from "react";
import { AddPaymentMethodModal } from "./AddPaymentMethodModel";
import toast from "react-hot-toast";

const MAX_CARDS = 3;

const cardFundingNames: Record<string, string> = {
  credit: "Credit card",
  debit: "Debit card",
  prepaid: "Prepaid card",
  unknown: "Card",
};

const isCardExpired = (
  expMonth: number | null | undefined,
  expYear: number | null | undefined,
): boolean => {
  if (!expMonth || !expYear) return false;

  const now = new Date();

  return (
    expYear < now.getFullYear() ||
    (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)
  );
};

export function PaymentMethod() {
  // API hooks
  const [setupIntent, { isLoading: isSetupLoading }] = useSetupIntentMutation();

  const {
    data: paymentList,
    isLoading: isListLoading,
    isFetching: isListFetching,
    isError: isListError,
    isSuccess: isListSuccess,
  } = usePaymentMethodListQuery({
    paymentMethodType: PaymentMethodType.CARD,
  });

  const [removePaymentMethod, { isLoading: isRemoveLoading }] =
    useRemovePaymentMethodMutation();

  const [setDefaultPaymentMethod, { isLoading: isSetDefaultLoading }] =
    useSetDefaultPaymentMethodMutation();

  // Local states
  const [paymentSetup, setPaymentSetup] = useState<{
    clientSecret: string;
    paymentMethodType: PaymentMethodType;
  } | null>(null);

  const [error, setError] = useState("");

  const [processingCardId, setProcessingCardId] = useState<string | null>(null);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Derived values
  const cards = paymentList?.data ?? [];

  const cardCount = cards.length;

  const canAddCard = isListSuccess && cardCount < MAX_CARDS;

  const isProcessing =
    isRemoveLoading ||
    isSetDefaultLoading ||
    isListFetching ||
    processingCardId !== null;

  // Remove card
  const removeCard = async (id: string) => {
    setProcessingCardId(id);

    try {
      const response = await removePaymentMethod({
        id,
      }).unwrap();

      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Remove card error:", error);

      toast.error("Unable to remove card. Please try again.");
    } finally {
      setProcessingCardId(null);
    }
  };

  // Set default card
  const setDefaultCard = async (id: string) => {
    setProcessingCardId(id);

    try {
      const response = await setDefaultPaymentMethod({
        id,
      }).unwrap();

      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Set default card error:", error);

      toast.error("Unable to set default card.");
    } finally {
      setProcessingCardId(null);
    }
  };

  // Initialize Stripe SetupIntent
  const handleAddPaymentMethod = async (
    paymentMethodType: PaymentMethodType,
  ) => {
    setError("");

    if (!canAddCard) {
      toast.error("Unable to add another card.");
      return;
    }

    try {
      const response = await setupIntent({
        paymentMethodType,
      }).unwrap();

      if (!response.success) {
        setError(response.message);
        return;
      }

      setPaymentSetup({
        clientSecret: response.data.clientSecret,
        paymentMethodType,
      });
    } catch (error) {
      console.error("SetupIntent failed:", error);

      setError("Unable to initialize payment method. Please try again.");
    }
  };

  // Close payment modal
  const handleCloseModal = () => {
    setPaymentSetup(null);
  };

  // Payment method successfully saved
  const handlePaymentMethodSuccess = () => {
    setPaymentSetup(null);
  };

  return (
    <>
      <div className="flex flex-col gap-6 px-6 py-5 rounded-2xl">
        {/* Page header */}
        <div className="flex flex-row justify-between gap-4">
          <div>
            <h1 className="font-semibold text-[32px] text-[rgb(28,25,23)]">
              Payment methods
            </h1>

            <p className="font-normal text-[rgb(87,83,78)]">
              Cards and US bank accounts you can pay with at checkout.
            </p>
          </div>

          <div className="flex flex-row gap-2">
            {canAddCard && (
              <Button
                disabled={
                  isSetupLoading || isProcessing || paymentSetup !== null
                }
                onClick={() => handleAddPaymentMethod(PaymentMethodType.CARD)}
                className="w-28! h-10! font-extralight! inline-flex! items-center justify-center"
              >
                <Plus className="w-5 h-5" />
                Add card
              </Button>
            )}
          </div>
        </div>

        {/* SetupIntent loading */}
        {isSetupLoading && (
          <p className="text-sm text-stone-500">
            Initializing secure payment form...
          </p>
        )}

        {/* SetupIntent error */}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* Cards section */}
        <div className="border border-[#E7E5E4] rounded-2xl bg-white px-6 py-4 flex flex-col gap-4">
          {/* Section header */}
          <div className="flex justify-between items-baseline">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-[20px]">Cards</h2>

              {isListSuccess && (
                <span className="text-sm text-stone-500">
                  {cardCount}/{MAX_CARDS} saved
                </span>
              )}
            </div>

            <span className="text-[16px] text-[rgb(87,83,78)] font-extralight">
              Visa, Mastercard, American Express, Discover
            </span>
          </div>

          {/* Maximum card limit */}
          {isListSuccess && cardCount >= MAX_CARDS && (
            <p className="text-sm text-stone-500">
              You have reached the maximum limit of {MAX_CARDS} cards. Remove an
              existing card to add another.
            </p>
          )}

          {/* Loading state */}
          {isListLoading ? (
            <div className="py-6 text-center text-stone-500">
              Loading payment methods...
            </div>
          ) : isListError ? (
            /* Error state */
            <div className="py-6 text-center text-red-500">
              Unable to load payment methods.
            </div>
          ) : cards.length === 0 ? (
            /* Empty state */
            <div className="py-8 text-center border-t border-stone-200">
              <p className="font-medium text-stone-700">No saved cards</p>

              <p className="text-sm text-stone-500 mt-1">
                Add a card for faster and easier checkout.
              </p>
            </div>
          ) : (
            /* Payment method list */
            <div className="flex flex-col gap-4 border-t border-t-[#e5e2e2] pt-2">
              {cards.map((item) => {
                const brand = item.brand?.trim().toLowerCase() ?? "";

                const brandImage = cardBrandImages[brand];

                const brandName =
                  cardBrandNames[brand] || item.brand?.trim() || "Card";

                // First two uppercase letters
                const brandInitials = brandName.slice(0, 2).toUpperCase();

                const fundingName =
                  cardFundingNames[item.funding ?? "unknown"] ?? "Card";

                const expired = isCardExpired(item.expMonth, item.expYear);

                const isCurrentCardProcessing = processingCardId === item.id;

                return (
                  <div key={item.id} className="flex items-center gap-3 py-4">
                    {/* Card brand logo or initials */}
                    {brandImage && !failedImages[brand] ? (
                      <img
                        src={brandImage}
                        alt={brandName}
                        className="w-14 h-12 shrink-0 object-contain"
                        onError={() =>
                          setFailedImages((previous) => ({
                            ...previous,
                            [brand]: true,
                          }))
                        }
                      />
                    ) : (
                      <div
                        title={brandName}
                        className="w-14 h-12 shrink-0 flex items-center justify-center rounded-lg border border-stone-200 bg-stone-100 text-stone-600 font-semibold text-lg"
                      >
                        {brandInitials}
                      </div>
                    )}

                    {/* Card details */}
                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-medium text-[18px]">
                          {brandName} ending in {item.last4}
                        </p>

                        {/* Default badge */}
                        {item.isDefault && (
                          <span className="bg-[#F6E7DD] text-brand text-xs font-semibold px-2 py-1 rounded-full">
                            Default
                          </span>
                        )}

                        {/* Expired badge */}
                        {expired && (
                          <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-1 rounded-full">
                            Expired
                          </span>
                        )}
                      </div>

                      {/* Cardholder, funding and expiry */}
                      <p className="text-[14px] text-stone-500">
                        {item.holderName || "Cardholder"}

                        {" · "}

                        {fundingName}

                        {" · "}

                        {item.expMonth && item.expYear
                          ? `${expired ? "Expired" : "Expires"} ${String(
                              item.expMonth,
                            ).padStart(
                              2,
                              "0",
                            )}/${String(item.expYear).slice(-2)}`
                          : "Expiry unavailable"}
                      </p>
                    </div>

                    {/* Set default button */}
                    {!item.isDefault && !expired && (
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => setDefaultCard(item.id)}
                        className="cursor-pointer border text-[rgb(28,25,23)] font-semibold text-[14px] rounded-[10px] min-w-30.75 h-9 px-3.5 border-[rgb(214,211,206)] bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isCurrentCardProcessing && isSetDefaultLoading
                          ? "Updating..."
                          : "Set as default"}
                      </button>
                    )}

                    {/* Remove button */}
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => removeCard(item.id)}
                      className="cursor-pointer text-brand disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isCurrentCardProcessing && isRemoveLoading
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Security information */}
        <div className="rounded-2xl px-6 py-4">
          <div className="flex flex-row justify-between gap-6">
            <div className="text-[14px] text-[#44403C] flex gap-3 py-4 px-4.5 bg-white rounded-[14px]">
              <Lock className="h-6 w-6 shrink-0" />

              <p className="text-[16px]">
                Card and bank details are entered in our payment provider's
                secure form. We store limited payment method information, such
                as the last four digits and expiry date, but not your full card
                number or CVC.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stripe payment modal */}
      {paymentSetup && (
        <AddPaymentMethodModal
          clientSecret={paymentSetup.clientSecret}
          paymentMethodType={paymentSetup.paymentMethodType}
          onClose={handleCloseModal}
          onSuccess={handlePaymentMethodSuccess}
        />
      )}
    </>
  );
}
