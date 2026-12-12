import { Plus, X } from "lucide-react";
import { Button } from "../../components/Button";
import { useState } from "react";
import { AddressModel } from "../AddressModel";
import {
  useAddressesQuery,
  useRemoveAddressMutation,
  useSetDefaultAddressMutation,
} from "../../services/userApi";
import type { addAddressPayload } from "../../types/userTypes";
import toast from "react-hot-toast";

const MAX_ADDRESS = 3;

export function AddressPage() {
  const [addressModel, setAddressModel] = useState<boolean>(false);
  const { data: addressesList } = useAddressesQuery();
  const [selectedAddress, setSelectedAddress] =
    useState<addAddressPayload | null>(null);
  const [setDefaultAddress, { isLoading: isSetDefault }] =
    useSetDefaultAddressMutation();
  const [removeAddress, { isLoading: isRemoveLoading }] =
    useRemoveAddressMutation();

  function addressModelHandler() {
    setSelectedAddress(null);
    setAddressModel(false);
  }

  function selectedAddressHandler(item: addAddressPayload) {
    setSelectedAddress(item);
    setAddressModel(true);
  }

  async function handleSetDefaultAddress(id: string) {
    try {
      const result = await setDefaultAddress({ id }).unwrap();
      toast.success(result.message);
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  }

  async function handleRemoveAddress(id: string) {
    try {
      const result = await removeAddress({ id }).unwrap();
      toast.success(result.message);
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  }
  return (
    <>
      <div className="flex flex-col gap-6 px-6 py-5 rounded-2xl">
        {/* Page header */}
        <div className="flex flex-row justify-between items-end gap-4">
          <div>
            <h1 className="font-semibold text-[32px] text-[rgb(28,25,23)]">
              Addresses
            </h1>

            <p className="font-normal text-[rgb(87,83,78)]">
              Where we deliver your orders. Your default address is selected as
              checkout.
            </p>
          </div>

          {/* <div className="flex flex-row gap-2">
            <Button
              // disabled={isSetupLoading || isProcessing || paymentSetup !== null}
              // onClick={() => handleAddPaymentMethod(PaymentMethodType.CARD)}
              className="min-w-48! h-10! font-extralight! inline-flex! items-center justify-center"
            >
              <Plus className="w-5 h-5" />
              Add new address
            </Button>
          </div> */}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {addressesList &&
            addressesList.data.length > 0 &&
            addressesList.data.map((item: addAddressPayload) => (
              <div
                key={item.id}
                className="bg-white border-brand rounded-2xl border-2 min-h-64 p-5.5 flex flex-col"
              >
                <div className="flex flex-col gap-4 flex-1">
                  <div className="flex gap-1 font-[12px]">
                    <div className="text-[12px] font-semibold text-center text-[#44403C] w-16 h-6 py-0.75 px-2.5 bg-[#F5F5F4] rounded-[999px]">
                      {item.addressType}
                    </div>
                    {item.isDefault && (
                      <div className="text-[12px] font-semibold text-brand w-16 h-6 py-0.75 px-2.5 bg-[#F6E7DD] rounded-[999px]">
                        Default
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <div className="flex flex-col gap-1 text-[15px] font-extralight">
                      <p className="text-[rgb(28,25,23)] font-semibold">
                        {item.name}
                      </p>
                      <p>{item.addressLine1}</p>
                      <p>{item.addressLine2}</p>
                      <p>
                        Phone: {item.countryCode} {item.mobileNumber}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-2 flex items-center justify-between gap-3 shrink-0">
                    <div className="flex flex-row gap-2 flex-1">
                      <Button
                        // disabled={isSetupLoading || isProcessing || paymentSetup !== null}
                        onClick={() => selectedAddressHandler(item)}
                        variant="outline"
                        className=" w-15! h-8! font-extralight! inline-flex! items-center justify-center text-[14px]!"
                      >
                        <Plus className="w-3 h-3 " />
                        Edit
                      </Button>
                      {!item.isDefault && (
                        <Button
                          variant="outline"
                          disabled={isSetDefault}
                          onClick={() => {
                            if (item.id) handleSetDefaultAddress(item.id);
                          }}
                          className=" w-32! h-8! font-extralight! inline-flex! items-center justify-center text-[14px]!"
                        >
                          <Plus className="w-3 h-3" />
                          Set as default
                        </Button>
                      )}
                    </div>
                    <Button
                      variant="without_outline"
                      disabled={isRemoveLoading}
                      onClick={() => {
                        if (item.id) handleRemoveAddress(item.id);
                      }}
                      className=" w-25! h-8! font-extralight! inline-flex! items-center gap-1! text-[14px]!"
                    >
                      <Plus className="w-3 h-3" />
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          {addressesList && addressesList.data.length < MAX_ADDRESS && (
            <div className=" border-[rgb(214,211,206)] rounded-2xl border-2 border-dashed min-h-64 p-5.5">
              <div className="flex justify-center items-center w-full h-full">
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-[#F6E7DD] rounded-full h-10 w-10 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setAddressModel(true);
                      }}
                      className="cursor-pointer"
                    >
                      <Plus className="w-6 h-6 text-brand " />
                    </button>
                  </div>
                  <p className="text-[#44403C] font-semibold text-[15px]">
                    Add a new address
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {addressModel && (
        <AddressModel
          onClick={addressModelHandler}
          value={addressModel}
          selectedAddress={selectedAddress}
        />
      )}
    </>
  );
}
