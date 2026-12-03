import { parsePhoneNumberFromString } from "libphonenumber-js";

export const normalizePhoneNumber = (phone) => {
  const phoneNumber = parsePhoneNumberFromString(phone, "CA");

  if (!phoneNumber || !phoneNumber.isValid()) {
    throw new Error("Invalid Canadian phone number");
  }

  if (phoneNumber.country !== "CA") {
    throw new Error("Phone number must be Canadian");
  }

  return phoneNumber.number;
};