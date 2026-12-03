import { describe, it, expect } from "@jest/globals";
import { normalizePhoneNumber } from "../src/utils/phone.utils.js";

describe("Phone Number Normalization", () => {
  it("should normalize an Canadian phone number", () => {
    const result = normalizePhoneNumber("4161234567");

    expect(result).toBe("+14161234567");
  });

  it("should normalize a number with country code", () => {
    const result = normalizePhoneNumber("+1 416 123 4567");

    expect(result).toBe("+14161234567");
  });

  it("should reject invalid phone numbers", () => {
    expect(() => {
      normalizePhoneNumber("12345");
    }).toThrow("Invalid Canadian phone number");
  });

  it("should reject non-Canadian phone numbers", () => {
    expect(() => {
      normalizePhoneNumber("+44 20 7946 0958");
    }).toThrow("Phone number must be Canadian");
  });
});

