import { ChevronDown, X } from "lucide-react";
import { TextField } from "../components/TextField";
import { RadioButton } from "../components/RadioButton";
import { ADDRESS_TYPE } from "../constants/constant";
import { CheckBoxButton } from "../components/CheckBoxButton";
import { Button } from "../components/Button";
import React, { useEffect, useRef, useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  addAddressSchema,
  type AddAddressFormValues,
} from "../schemas/address.schema";
import type {
  ADDRESS_VALUE_TYPES,
  PLACE_SUGGESTION,
} from "../types/constantsType";
import {
  extractAddress,
  fetchAutoCompleteAddress,
  fetchPlacesDetails,
} from "../utils/googleFunction";
import { COUNTRY_CODES } from "../constants/countryCodes";
import {
  useAddAddressMutation,
  useUpdateAddressMutation,
} from "../services/userApi";
import toast from "react-hot-toast";
import type { addAddressPayload } from "../types/userTypes";

type AddressModelType = {
  onClick: (value: boolean) => void;
  value: boolean;
  selectedAddress: addAddressPayload | null;
};

export function AddressModel({
  onClick,
  value,
  selectedAddress,
}: AddressModelType) {
  const isEditMode = selectedAddress !== null;
  const [suggestions, setSuggestions] = useState<PLACE_SUGGESTION[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [addressType, setAddressType] = useState<ADDRESS_VALUE_TYPES>("HOME");
  const [addAddress, { isLoading: isAddressLoading }] = useAddAddressMutation();
  const [updateAddress, { isLoading: isUpdateAddressLoading }] =
    useUpdateAddressMutation();

  const requestId = useRef(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isValid, isDirty, dirtyFields },
  } = useForm<AddAddressFormValues>({
    resolver: zodResolver(addAddressSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      countryCode: "+91",
      mobileNumber: "",
      pincode: "",
      city: "",
      state: "",
      country: "India",
      addressLine1: "",
      addressLine2: "",
      landmark: "",
      addressType: "HOME",
      isDefault: false,
    },
  });

  function handleRadioButton(value: ADDRESS_VALUE_TYPES) {
    setAddressType(value);
    setValue("addressType", value, { shouldDirty: true, shouldValidate: true });
  }

  async function handleSelectSuggestion(placeId: string) {
    setShowSuggestions(false);
    setIsLoading(false);

    const placesApi = await fetchPlacesDetails(placeId);
    if (!placesApi) return;
    const address = await extractAddress(placesApi);

    if (address?.city)
      setValue("city", address.city, {
        shouldDirty: true,
        shouldValidate: true,
      });
    if (address.country)
      setValue("country", address.country, {
        shouldDirty: true,
        shouldValidate: true,
      });
    if (address.pincode)
      setValue("pincode", address.pincode, {
        shouldDirty: true,
        shouldValidate: true,
      });
    if (address.state)
      setValue("state", address.state, {
        shouldDirty: true,
        shouldValidate: true,
      });
    setValue("addressLine2", address.addressLine2, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("latitude", address.latitude, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("longitude", address.longitude, {
      shouldDirty: true,
      shouldValidate: true,
    });
    console.log("Place Api", placesApi);
  }

  async function handlePincodeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target.value;
    if (!/^\d{0,6}$/.test(input)) return;
    const currentRequest = ++requestId.current;
    setValue("pincode", input, { shouldDirty: true, shouldValidate: true });

    setSuggestions([]);
    setShowSuggestions(false);
    watch("city", "");
    watch("state", "");

    if (input.length !== 6) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const response = await fetchAutoCompleteAddress(input);
      if (currentRequest !== requestId.current) return;
      setShowSuggestions(response.length > 0);
      setSuggestions(response);

      console.log("Address suggestions:", response);
    } catch (error) {
      console.error("Failed to fetch address:", error);
    } finally {
      if (currentRequest === requestId.current) {
        setIsLoading(false);
      }
    }
  }

  async function onSubmitForm(values: AddAddressFormValues) {
    try {
      if (selectedAddress) {
        if (!selectedAddress?.id) {
          toast.error("Invalid address Id");
          return;
        }
        if (!isDirty) {
          toast.error("No changes detected");
          return;
        }
        const updatedFields = Object.fromEntries(
          Object.keys(dirtyFields).map((key) => [
            key,
            values[key as keyof AddAddressFormValues],
          ]),
        ) as Partial<AddAddressFormValues>;
        const response = await updateAddress({
          ...updatedFields,
          id: selectedAddress.id,
        }).unwrap();
        toast.success(response.message);
        onClick(false);
      } else {
        const response = await addAddress(values).unwrap();
        toast.success(response.message);
        onClick(false);
      }
    } catch (error: any) {
      console.error("Error=>", error);
      toast.error(error?.data?.message || "Something went wrong");
    }
  }

  async function handleCheckBoxButton(value: boolean) {
    setValue("isDefault", value, { shouldDirty: true, shouldValidate: true });
  }
  useEffect(() => {
    if (selectedAddress) {
      reset(selectedAddress);
    }
  }, [selectedAddress, reset]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center  py-3 px-4 backdrop-blur-sm ">
      <div className=" bg-white rounded-2xl shadow-xl  overflow-y-auto flex flex-col gap-4 p-8 w-1/2">
        <div className="flex justify-between">
          <div className="flex flex-col ">
            <h1 className="text-[24px] font-semibold">
              {isEditMode ? "Edit address" : "Add a new address"}
            </h1>
            <p className="text-[15px] font-extralight">
              Enter the pincode first and we'll fetch the city and state.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClick(!value)}
            className="cursor-pointer hover:text-brand"
          >
            <X />
          </button>
        </div>

        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmitForm)}
        >
          <div className="grid grid-cols-2 gap-2">
            <TextField
              id="name"
              label="Full name"
              type="text"
              placeholder="Who will receive the order"
              {...register("name")}
              error={errors.name?.message}
            />
            <div>
              <label className="text-sm font-medium">Phone number</label>
              <div className="flex items-center h-12 border border-line rounded-lg">
                <div className="relative flex items-center h-full border-r border-line ">
                  <select
                    aria-label="Country code"
                    autoComplete="tel-country-code"
                    {...register("countryCode")}
                    className="h-full cursor-pointer appearance-none   bg-transparent pl-3 pr-8 text-[15px] font-medium text-stone-900 outline-none"
                  >
                    {COUNTRY_CODES.map(
                      (item: {
                        id: number;
                        code: string;
                        label: string;
                        countryName: string;
                        flag: string;
                        countryCode: string;
                      }) => (
                        <option key={item.id} value={item.code}>
                          {item.label}
                        </option>
                      ),
                    )}
                  </select>
                  <ChevronDown
                    size={16}
                    className=" absolute pointer-events-none  right-2.5 text-muted"
                  />
                </div>
                <div className="flex-1 h-full px-2">
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={14}
                    id="mobileNumber"
                    placeholder="884XXXXXX"
                    {...register("mobileNumber")}
                    className="w-full  h-full outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="relative">
              <TextField
                id="pincode"
                label="Pincode"
                type="text"
                placeholder="12343"
                value={watch("pincode")}
                onChange={handlePincodeChange}
                maxLength={6}
                inputMode="numeric"
                error={errors.pincode?.message}
              />
              {isLoading && (
                <p className="text-xs text-gray-500 mt-1">
                  Fetching address details...
                </p>
              )}
              {/* //top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 bg-white mt-1 border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
                  {suggestions.map((item: PLACE_SUGGESTION) => (
                    <button
                      key={item.placePrediction.placeId}
                      type="button"
                      onClick={() => {
                        handleSelectSuggestion(item.placePrediction.placeId);
                      }}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      {item.placePrediction.text.text}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <TextField
              id="city"
              label="City & state"
              type="text"
              placeholder="Filled from pincode"
              value={[watch("city"), watch("state")].filter(Boolean).join(",")}
              {...register("city")}
              error={errors.city?.message || errors.state?.message}
            />
          </div>
          <TextField
            id="flat"
            label="Flat, house no., building"
            type="text"
            placeholder="Filled from pincode"
            {...register("addressLine1")}
            error={errors.addressLine1?.message}
          />
          <TextField
            id="area"
            label="Area, street, sector"
            type="text"
            placeholder="Filled from pincode"
            {...register("addressLine2")}
            error={errors.addressLine2?.message}
          />
          <TextField
            id="landmark"
            label="Landmark (optional)"
            type="text"
            placeholder="Near Sanatni temple"
            {...register("landmark")}
            error={errors.landmark?.message}
          />
          <div className="flex flex-col gap-2">
            <p>Address type</p>
            <div className="flex gap-2">
              <RadioButton
                addressType={ADDRESS_TYPE}
                value={watch("addressType")}
                onChange={handleRadioButton}
              />
            </div>
          </div>
          <CheckBoxButton
            value={watch("isDefault")}
            onChange={handleCheckBoxButton}
          />
          <div className="flex gap-2">
            {isValid || isUpdateAddressLoading ? (
              <div>
                {isAddressLoading ? (
                  <Button type="submit" className="w-33.5! h-10! text-sm">
                    {isEditMode ? "Updating..." : "Saving..."}
                  </Button>
                ) : (
                  <Button type="submit" className="w-33.5! h-10! text-sm">
                    {isEditMode ? "Update address" : "Save address"}
                  </Button>
                )}
              </div>
            ) : (
              <Button type="submit" disabled className="w-33.5! h-10! text-sm">
                {isEditMode ? "Update address" : "Save address"}
              </Button>
            )}
            <Button
              onClick={() => onClick(!value)}
              className="w-20.25! h-10!"
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
