import axios from "axios";
import type {
  ADDRESS_COMPONENT,
  PLACES_RESPONSE,
} from "../types/constantsType";

export async function fetchAutoCompleteAddress(input: string) {
  try {
    const response = await axios.post(
      "https://places.googleapis.com/v1/places:autocomplete",
      {
        input: input,
        includedRegionCodes: ["in"],
        languageCode: "en",
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
        },
      },
    );

    return response.data?.suggestions ?? [];
  } catch (error) {
    console.error("Google autocomplete Api Error:", error);
  }
}

export async function fetchPlacesDetails(input: string | null) {
  try {
    if (!input || input === null) return null;
    const response = await axios.get(
      `https://places.googleapis.com/v1/places/${input}`,

      {
        headers: {
          "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "id,formattedAddress,addressComponents,location",
        },
      },
    );
    console.log("Google Place", response);
    return response.data;
  } catch (error) {
    console.error("Google Place Api Error:", error);
  }
}

export async function extractAddress(item: PLACES_RESPONSE) {
  const city = item.addressComponents.find((item: ADDRESS_COMPONENT) =>
    item.types.includes("locality"),
  )?.longText;

  const state = item.addressComponents.find((item: ADDRESS_COMPONENT) =>
    item.types.includes("administrative_area_level_1"),
  )?.longText;

  const country = item.addressComponents.find((item: ADDRESS_COMPONENT) =>
    item.types.includes("country"),
  )?.longText;

  const pincode = item.addressComponents.find((item: ADDRESS_COMPONENT) =>
    item.types.includes("postal_code"),
  )?.longText;

  const latitude = item.location.latitude;
  const longitude = item.location.longitude;
  const addressLine2 = item.formattedAddress;
  return { city, state, country, pincode, latitude, longitude, addressLine2 };
}
