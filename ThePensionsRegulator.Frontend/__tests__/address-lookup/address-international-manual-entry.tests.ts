import { jest } from "@jest/globals";
import "@testing-library/jest-dom";
import { CountryOption } from "../../Scripts/address-lookup/types.js";
import { createMockAddressLookupContent } from "../../__test-helpers__/mock-address-lookup-content";
import * as realValidation from "../../../ThePensionsRegulator.GovUk.Frontend/Scripts/govuk-components/validation.js";

const focusFirstInvalidControl = jest.fn<(form: HTMLFormElement) => void>();

jest.unstable_mockModule(
    "/ThePensionsRegulator.GovUk.Frontend/js/govuk-components/validation.js",
    () => ({ ...realValidation, focusFirstInvalidControl })
);

const { renderAddressInternationalManualEntry, validateInternationalUkManualEntryAddress } =
    await import("../../Scripts/address-lookup/address-international-manual-entry.js");

const countries: CountryOption[] = [
	{ value: "FR", name: "France" },
	{ value: "US", name: "United States" }
];

function createValidValues(overrides: Partial<Parameters<typeof validateInternationalUkManualEntryAddress>[0]> = {}) {
	return {
		addressLine1: "123 Rue de Rivoli",
		addressLine2: "",
		addressLine3: "",
		postTown: "Paris",
		countyStateProvince: "",
		countryId: "FR",
		countryName: "France",
		postcode: "75001",
		...overrides
	};
}

describe("renderAddressInternationalManualEntry", () => {
	function createComponent() {
		const onAddressSubmitted = jest.fn();
		const onBackToSearchRequested = jest.fn();
		const content = createMockAddressLookupContent();
		const component = renderAddressInternationalManualEntry({ onAddressSubmitted, onBackToSearchRequested, countries, content });

		return { component, onAddressSubmitted, onBackToSearchRequested, content };
	}

	it("renders the international entry fields, country options, and secondary actions", () => {
		const { component, content } = createComponent();
		const confirmButton = component.querySelector<HTMLButtonElement>("button");
		const backLink = component.querySelector<HTMLAnchorElement>("a");
		
		const addressLine1 = component.querySelector<HTMLInputElement>("#address-line-1");
		expect(addressLine1).toHaveClass("govuk-input", "govuk-input--width-20");
		expect(addressLine1).toHaveAttribute("autocomplete", "address-line1");

		const addressLine2 = component.querySelector<HTMLInputElement>("#address-line-2");
		expect(addressLine2).toHaveClass("govuk-input", "govuk-input--width-20");
		expect(addressLine2).toHaveAttribute("autocomplete", "address-line2");
		
		const addressLine3 = component.querySelector<HTMLInputElement>("#address-line-3");
		expect(addressLine3).toHaveClass("govuk-input", "govuk-input--width-20");
		expect(addressLine3).toHaveAttribute("autocomplete", "address-line3");
		
		const postTown = component.querySelector<HTMLInputElement>("#post-town");
		expect(postTown).toHaveClass("govuk-input", "govuk-input--width-20");
		expect(postTown).toHaveAttribute("autocomplete", "address-level2");
		
		const countyStateProvince = component.querySelector<HTMLInputElement>("#county-state-province");
		expect(countyStateProvince).toHaveClass("govuk-input", "govuk-input--width-20");
		expect(countyStateProvince).toHaveAttribute("autocomplete", "address-level1");
		
		const postcode = component.querySelector<HTMLInputElement>("#postcode");
		expect(postcode).toHaveClass("govuk-input", "govuk-input--width-10");
		expect(postcode).toHaveAttribute("autocomplete", "postal-code");
		expect(component.querySelector("label[for='postcode']")).toHaveTextContent(content.i18n.internationalPostcodeLabel);
		
		const country = component.querySelector<HTMLSelectElement>("#country");
		expect(country).toHaveClass("govuk-select", "govuk-input--width-20");
		expect(Array.from(country!.options).map(option => [option.value, option.text])).toEqual([
			["", "Select a country"],
			["FR", "France"],
			["US", "United States"]
		]);
		expect(confirmButton).toHaveTextContent(content.i18n.confirmAddressLabel);
		expect(confirmButton).toHaveClass("govuk-button", "govuk-button--secondary");
		expect(confirmButton).toHaveAttribute("type", "button");
		expect(backLink).toHaveTextContent(content.i18n.backToPostcodeSearchLabel);
	});

	it("submits the selected country ID and name with a valid international address", () => {
		const { component, onAddressSubmitted } = createComponent();
		const addressLine1 = component.querySelector<HTMLInputElement>("#address-line-1");
		const postTown = component.querySelector<HTMLInputElement>("#post-town");
		const country = component.querySelector<HTMLSelectElement>("#country");
		const confirmButton = component.querySelector<HTMLButtonElement>("button");

		addressLine1!.value = "123 Rue de Rivoli";
		postTown!.value = "Paris";
		country!.value = "FR";

		confirmButton!.click();

		expect(onAddressSubmitted).toHaveBeenCalledWith({
			addressLine1: "123 Rue de Rivoli",
			addressLine2: "",
			addressLine3: "",
			postTown: "Paris",
			countyStateProvince: "",
			countryId: "FR",
			countryName: "France",
			postcode: ""
		});
	});

	it("shows errors for invalid fields and does not submit", () => {
		const { component, onAddressSubmitted } = createComponent();
		const addressLine1 = component.querySelector<HTMLInputElement>("#address-line-1");
		const postTown = component.querySelector<HTMLInputElement>("#post-town");
		const country = component.querySelector<HTMLSelectElement>("#country");

		component.querySelector<HTMLButtonElement>("button")!.click();

		expect(onAddressSubmitted).not.toHaveBeenCalled();
		expect(addressLine1).toHaveAttribute("aria-describedby", expect.stringContaining("address-line-1-error"));
		expect(postTown).toHaveAttribute("aria-describedby", expect.stringContaining("post-town-error"));
		expect(country).toHaveAttribute("aria-describedby", expect.stringContaining("country-error"));
		expect(component.querySelector("#address-line-1-error")).toHaveClass("govuk-error-message");
		expect(component.querySelector("#post-town-error")).toHaveClass("govuk-error-message");
		expect(component.querySelector("#country-error")).toHaveClass("govuk-error-message");
	});

	it("focuses on the first invalid element", () => {
		const { component } = createComponent();
		const form = document.createElement("form");
		form.appendChild(component);

		component.querySelector<HTMLButtonElement>("button")!.click();

		expect(focusFirstInvalidControl).toHaveBeenCalledWith(form);
	});

	

	it("clears validation errors when corrected values are confirmed", () => {
		const { component, onAddressSubmitted } = createComponent();
		const addressLine1 = component.querySelector<HTMLInputElement>("#address-line-1");
		const postTown = component.querySelector<HTMLInputElement>("#post-town");
		const country = component.querySelector<HTMLSelectElement>("#country");
		const confirmButton = component.querySelector<HTMLButtonElement>("button");

		confirmButton!.click();
		addressLine1!.value = "123 Rue de Rivoli";
		postTown!.value = "Paris";
		country!.value = "FR";
		confirmButton!.click();

		expect(onAddressSubmitted).toHaveBeenCalledTimes(1);
		expect(component.querySelector("#address-line-1-error")).toBeNull();
		expect(component.querySelector("#post-town-error")).toBeNull();
		expect(component.querySelector("#country-error")).toBeNull();
	});

	it("calls the back-to-search handler without navigating", () => {
		const { component, onBackToSearchRequested } = createComponent();
		const clickEvent = new MouseEvent("click", { cancelable: true });

		component.querySelector<HTMLAnchorElement>("a")!.dispatchEvent(clickEvent);

		expect(clickEvent.defaultPrevented).toBe(true);
		expect(onBackToSearchRequested).toHaveBeenCalledTimes(1);
	});

	it("uses the fieldset form group as the submission-error anchor", () => {
		const { component } = createComponent();
		const fieldset = component.querySelector("fieldset");

		expect(fieldset?.parentElement).toHaveAttribute("data-address-lookup-submit-error-anchor");
	});

	it("confirms on Enter from the country select without default submission", () => {
		const { component, onAddressSubmitted } = createComponent();
		component.querySelector<HTMLInputElement>("#address-line-1")!.value = "123 Rue de Rivoli";
		component.querySelector<HTMLInputElement>("#post-town")!.value = "Paris";
		const country = component.querySelector<HTMLSelectElement>("#country")!;
		country.value = "FR";
		const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });

		country.dispatchEvent(event);

		expect(event.defaultPrevented).toBe(true);
		expect(onAddressSubmitted).toHaveBeenCalledTimes(1);
		expect(onAddressSubmitted).toHaveBeenCalledWith(expect.objectContaining({ countryId: "FR", countryName: "France" }));
	});
});

describe("validateInternationalUkManualEntryAddress", () => {
	const content = createMockAddressLookupContent();

	it.each(["addressLine1", "addressLine2", "addressLine3", "postTown", "countyStateProvince"] as const)(
		"accepts exactly 100 trimmed characters in %s", fieldName => {
			expect(validateInternationalUkManualEntryAddress(createValidValues({ [fieldName]: ` ${"A".repeat(100)} ` }), content).isValid)
				.toBe(true);
		}
	);

	it.each(["", "1234567890"])("accepts an optional or maximum-length international postcode: %s", postcode => {
		expect(validateInternationalUkManualEntryAddress(createValidValues({ postcode }), content).isValid).toBe(true);
	});

	it.each([undefined, "   "])("reports a required-country error for %s", countryId => {
		expect(validateInternationalUkManualEntryAddress(createValidValues({ countryId }), content)).toEqual({
			isValid: false, errorMessages: [{ fieldName: "countryId", message: content.i18n.countryRequiredErrorMessage }]
		});
	});
	it("returns an international address when required fields are valid", () => {
		expect(validateInternationalUkManualEntryAddress(createValidValues(), content)).toEqual({
			isValid: true,
			address: createValidValues()
		});
	});

	it.each([
		["addressLine1", { addressLine1: "" }],
		["addressLine1", { addressLine1: "a".repeat(101) }],
		["addressLine2", { addressLine2: "a".repeat(101) }],
		["addressLine3", { addressLine3: "a".repeat(101) }],
		["postTown", { postTown: "" }],
		["postTown", { postTown: "a".repeat(101) }],
		["countyStateProvince", { countyStateProvince: "a".repeat(101) }],
		["countryId", { countryId: "" }],
		["postcode", { postcode: "a".repeat(11) }]
	] as const)("returns one error for an invalid %s value", (fieldName, overrides) => {
		const result = validateInternationalUkManualEntryAddress(createValidValues(overrides), content);

		expect(result.isValid).toBe(false);
		if (!result.isValid) {
			expect(result.errorMessages).toHaveLength(1);
			expect(result.errorMessages[0].fieldName).toBe(fieldName);
		}
	});

	it("returns one error per invalid field in form order", () => {
		const result = validateInternationalUkManualEntryAddress(createValidValues({
			addressLine1: "",
			postTown: "",
			countryId: ""
		}), content);

		expect(result).toEqual({
			isValid: false,
			errorMessages: [
				{ fieldName: "addressLine1", message: content.i18n.addressLine1RequiredErrorMessage },
				{ fieldName: "postTown", message: content.i18n.postTownRequiredErrorMessage },
				{ fieldName: "countryId", message: content.i18n.countryRequiredErrorMessage }
			]
		});
	});
});
