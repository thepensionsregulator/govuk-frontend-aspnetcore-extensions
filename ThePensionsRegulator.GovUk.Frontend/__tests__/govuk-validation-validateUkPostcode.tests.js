import { govuk } from "../Scripts/govuk-validation";
import { jest } from '@jest/globals';

describe("validateUkPostcode", () => {
  const params = {
    pattern: "^[\\s()-.]*[A-Za-z()-.]{1,2}[\\s()-.]*[0-9()-.]{1,2}[\\s()-.]*[A-Za-z()-.]?[\\s()-.]*[0-9()-.][\\s()-.]*[ABDEFGHJLNPQRSTUWXYZabdefghjlnpqrstuwxyz()-.]{2}[\\s()-.]*$"
  };

  it("should allow valid postcode formats", () => {
    const shouldBeValid = [
      "",
      "BN7 4DW",
      "bn74dw",
      " BN 77 4 DW ",
      "- BN-7-4-DW-"
    ];

    shouldBeValid.map((x) => {
      const result = govuk().validateUkPostcode(x, null, params);
      expect(result).toBe(true);
    });
  });

  it("should reject invalid postcode formats", () => {
    const shouldBeInvalid = [
      "SW1A~0AA",
      "SW1A OAA",
      "S11A"
    ];

    shouldBeInvalid.map((x) => {
      const result = govuk().validateUkPostcode(x, null, params);
      expect(result).toBe(false);
    });
  });
});
