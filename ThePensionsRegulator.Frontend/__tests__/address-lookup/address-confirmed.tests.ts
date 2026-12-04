import "@testing-library/jest-dom";
import { jest } from "@jest/globals";
import { renderConfirmedAddress } from "../../Scripts/address-lookup/address-confirmed";
import type { AddressFields, ConfirmedAddress } from "../../Scripts/address-lookup/types";
import { createMockAddressLookupContent } from "../../__test-helpers__/mock-address-lookup-content";

describe("renderConfirmedAddress", () => {
    const completeAddress: ConfirmedAddress = {
        addressLine1: "10 High Street",
        addressLine2: "Flat 2",
        addressLine3: "West End",
        postTown: "London",
        postCounty: "Greater London",
        countryId: "GB",
        postcode: "SW1A 2AA",
        uprn: "100000000001"
    };
    const fields: AddressFields = {
        addressLine1: { name: "addressLine1", value: "old value" },
        addressLine2: { name: "addressLine2",  value: "old value" },
        addressLine3: { name: "addressLine3",  value: "old value" },
        postTown: { name: "postTown",  value: "old value" },
        postCounty: { name: "postCounty",  value: "old value" },
        countryId: { name: "countryId",  value: "old value" },
        postcode: { name: "postcode",  value: "old value" },
        uprn: { name: "uprn", value: "old value" }
    };
    const content = createMockAddressLookupContent();

    it("should render populated address fields in a paragraph separated by breaks", () => {
        const component = renderConfirmedAddress({address: completeAddress, onBackToSearchRequested: jest.fn(), fields, content });
        const paragraph = component.querySelector("p");

        expect(paragraph).not.toBeNull();
        expect(paragraph).toHaveClass("govuk-body");
        expect(paragraph).toHaveClass("confirmed-address");
        expect(paragraph).toHaveTextContent("10 High StreetFlat 2West EndLondonGreater LondonSW1A 2AA");
        expect(paragraph?.querySelectorAll("br")).toHaveLength(5);
    });

    it("should render a visually hidden context for screen readers, the paragraph should be able to be tabbed to", () => {
        const component = renderConfirmedAddress({address: completeAddress, onBackToSearchRequested: jest.fn(), fields, content });
        const paragraph = component.querySelector("p");

        expect(paragraph).not.toBeNull();
        expect(paragraph).toHaveAttribute("tabindex", "-1");
        const context = paragraph?.querySelector("span.govuk-visually-hidden");
        expect(context).not.toBeNull();
        expect(context).toHaveTextContent("Confirmed address:");
    });

    it("should render a 'change address' button, that calls the backToSearch function when clicked", () => {
        const backToSearchFunction = jest.fn();
        const component = renderConfirmedAddress({address: completeAddress, onBackToSearchRequested: backToSearchFunction, fields, content });
        const button = component.querySelector("button");

        expect(button).not.toBeNull();
        expect(button).toHaveTextContent(content.i18n.changeAddressLabel);
        expect(backToSearchFunction).not.toHaveBeenCalled();
        button?.click();
        expect(backToSearchFunction).toHaveBeenCalled();
    });

    it("should omit optional fields without adding blank lines", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };
        
        const paragraph = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content }).querySelector("p");

        expect(paragraph).toHaveTextContent("10 High StreetSW1A 2AA");
        expect(paragraph?.querySelectorAll("br")).toHaveLength(1);
    });

    it("should omit optional fields when they are empty string without adding blank lines", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            addressLine2: "",
            addressLine3: "",
            postTown: "",
            postCounty: "",
            countryId: "GB",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        const paragraph = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content }).querySelector("p");

        expect(paragraph).toHaveTextContent("10 High StreetSW1A 2AA");
        expect(paragraph?.querySelectorAll("br")).toHaveLength(1);
    });

    it.each([
        { countryId: "GB", countryName: "United Kingdom", expectedCountry: false },
        { countryId: "FR", countryName: "France", expectedCountry: true }
    ])("should $expectedCountry show the country name for $countryId addresses", ({ countryId, countryName, expectedCountry }) => {
        const address: ConfirmedAddress = {
            addressLine1: "10 Rue de Rivoli",
            postTown: "Paris",
            countryId,
            countryName,
            postcode: "75001",
            uprn: ""
        };

        const paragraph = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content }).querySelector("p");

        if (expectedCountry) {
            expect(paragraph).toHaveTextContent(countryName);
        } else {
            expect(paragraph).not.toHaveTextContent(countryName);
        }
    });

    it("should create hidden inputs with the confirmed address field IDs", () => {
        const component = renderConfirmedAddress({address: completeAddress, onBackToSearchRequested: jest.fn(), fields, content });
        const expectedValues : ConfirmedAddress = {
            addressLine1: "10 High Street",
            addressLine2: "Flat 2",
            addressLine3: "West End",
            postTown: "London",
            postCounty: "Greater London",
            countryId: "GB",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        for (const [id, value] of Object.entries(expectedValues)) {
            const input = component.querySelector<HTMLInputElement>(`#${id}`);
            expect(input).toHaveValue(value);
            expect(input).toHaveAttribute("type", "hidden");
        }
    });

    it("should create hidden inputs with values in TitleCase", () => {
        const lowercaseAddress : ConfirmedAddress = {
            addressLine1: "flat 2",
            addressLine2: "10 high street",
            addressLine3: "west end",
            postTown: "london",
            postCounty: "greater london",
            countryId: "GB",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };
        const uppercaseAddress : ConfirmedAddress = {
            addressLine1: "FLAT 2",
            addressLine2: "10 HIGH STREET",
            addressLine3: "WEST END",
            postTown: "LONDON",
            postCounty: "GREATER LONDON",
            countryId: "GB",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };
        const expectedTitleCaseAddress: ConfirmedAddress = {
            addressLine1: "Flat 2",
            addressLine2: "10 High Street",
            addressLine3: "West End",
            postTown: "London",
            postCounty: "Greater London",
            countryId: "GB",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        const lowercaseProvidedComponent = renderConfirmedAddress({address: lowercaseAddress, onBackToSearchRequested: jest.fn(), fields, content });
        const uppercaseProvidedComponent = renderConfirmedAddress({address: uppercaseAddress, onBackToSearchRequested: jest.fn(), fields, content });
        for (const [id, value] of Object.entries(expectedTitleCaseAddress)) {
            const input = lowercaseProvidedComponent.querySelector<HTMLInputElement>(`#${id}`);
            expect(input).toHaveValue(value);
            expect(input).toHaveAttribute("type", "hidden");
        }
        for (const [id, value] of Object.entries(expectedTitleCaseAddress)) {
            const input = uppercaseProvidedComponent.querySelector<HTMLInputElement>(`#${id}`);
            expect(input).toHaveValue(value);
            expect(input).toHaveAttribute("type", "hidden");
        }
    });

    it("should omit hidden inputs for absent optional values, apart from countryId", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        const component = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content });

        expect(component.querySelector("#addressLine2")).toBeNull();
        expect(component.querySelector("#addressLine3")).toBeNull();
        expect(component.querySelector("#postTown")).toBeNull();
        expect(component.querySelector("#postCounty")).toBeNull();
        expect(component.querySelector("#countryId")).not.toBeNull();
    });

    it("should create a hidden input for countryId with the value 'GB' if the countryId is not provided in the address and countries are not specified", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        const component = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content });
        const countryInput = component.querySelector<HTMLInputElement>("#countryId");
        expect(countryInput).not.toBeNull();
        expect(countryInput).toHaveValue("GB");
    });

    it("should create a hidden input for countryId with the value for 'United Kingdom' if the countryId is not provided in the address and countries include 'United Kingdom'", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            postcode: "SW1A 2AA",
            uprn: "100000000001"
        };

        const countries = [{ name: "United Kingdom", value: "UK" }];

        const component = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content, countries });
        const countryInput = component.querySelector<HTMLInputElement>("#countryId");
        expect(countryInput).not.toBeNull();
        expect(countryInput).toHaveValue("UK");
    });

    it("should create a hidden input for countryId with the value for the country selected in the countries list", () => {
        const address: ConfirmedAddress = {
            addressLine1: "10 High Street",
            postcode: "SW1A 2AA",
            uprn: "100000000001",
            countryName: "France",
            countryId: "FR"
        };

        const countries = [{ name: "France", value: "FR" }];

        const component = renderConfirmedAddress({address, onBackToSearchRequested: jest.fn(), fields, content, countries });
        const countryInput = component.querySelector<HTMLInputElement>("#countryId");
        expect(countryInput).not.toBeNull();
        expect(countryInput).toHaveValue("FR");
    });

    it("omits the change-address action when no callback is supplied", () => {
        const component = renderConfirmedAddress({ address: completeAddress, fields, content });

        expect(component.querySelector("button")).toBeNull();
        expect(component.querySelector("#addressLine1")).toHaveValue(completeAddress.addressLine1);
    });

    it("uses configured field names and ignores unconfigured fields", () => {
        const component = renderConfirmedAddress({
            address: completeAddress,
            fields: { addressLine1: { name: "Office.AddressLine1", value: "old value" }, postcode: undefined },
            content
        });

        expect(component.querySelectorAll("input")).toHaveLength(1);
        expect(component.querySelector("#addressLine1")).toHaveAttribute("name", "Office.AddressLine1");
        expect(component.querySelector("#addressLine1")).toHaveValue("10 High Street");
        expect(component.querySelector("#postcode")).toBeNull();
    });

    it("title-cases the displayed address and title-cases submitted values, preserving postcode casing", () => {
        const address = { addressLine1: "10 HIGH STREET", postTown: "LONDON", postcode: "SW1A 2AA" };
        const component = renderConfirmedAddress({ address, fields, content });

        expect(component.querySelector("p")).toHaveTextContent("10 High StreetLondonSW1A 2AA");
        expect(component.querySelector("#addressLine1")).toHaveValue("10 High Street");
        expect(component.querySelector("#postcode")).toHaveValue("SW1A 2AA");
    });
});
