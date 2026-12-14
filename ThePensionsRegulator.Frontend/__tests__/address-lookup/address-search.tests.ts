import { jest } from "@jest/globals";
import "@testing-library/jest-dom";
import { renderAddressSearch } from "../../Scripts/address-lookup/address-search";
import { FetchAddressSearchService } from "../../Scripts/address-lookup/address-search-service";
import { createMockAddressLookupContent } from "../../__test-helpers__/mock-address-lookup-content";
import type { AddressSearchCriteria, AddressSearchResult } from "../../Scripts/address-lookup/types";

describe("renderAddressSearch", () => {
    function createSearch(criteria?: AddressSearchCriteria){
        const searchService = new FetchAddressSearchService({ searchEndpoint: "https://example.com/search", fetchFunction: jest.fn(() => Promise.resolve(new Response())) });
        const searchAddress = jest.fn<(postcode: string) => Promise<AddressSearchResult[]>>().mockResolvedValue([]);
        searchService.searchAddress = searchAddress;
        const onSearchSuccess = jest.fn<(results: AddressSearchResult[], criteria: AddressSearchCriteria) => void>();
        const onInternationalEntryRequested = jest.fn<() => void>(); 
        const content = createMockAddressLookupContent();
        const component = renderAddressSearch({ searchService, onSearchSuccess, criteria, onInternationalEntryRequested, content });

        const buildingInput = component.querySelector<HTMLInputElement>("#building");
        const postcodeInput = component.querySelector<HTMLInputElement>("#postcode");
        const button = component.querySelector<HTMLButtonElement>("button");
        const internationalLink = component.querySelector<HTMLAnchorElement>("a");

        return { component, buildingInput, postcodeInput, button, internationalLink, searchOptions: searchAddress, onSearchSuccess, onInternationalEntryRequested, content };
    }
    
    it("should leave the inputs empty when no criteria is provided", () => {
        const { buildingInput, postcodeInput } = createSearch();

        expect(buildingInput).toHaveValue("");
        expect(postcodeInput).toHaveValue("");
    });

    it("should pre-fill the inputs from the provided criteria", () => {
        const { buildingInput, postcodeInput } = createSearch({ buildingName: "1", postcode: "SW1A 2AA" });

        expect(buildingInput).toHaveValue("1");
        expect(postcodeInput).toHaveValue("SW1A 2AA");
    });

    it("should render search inputs and a button in a fieldset", () => {
        const { component, buildingInput, postcodeInput, button, content } = createSearch();
        const fieldset = component.querySelector("fieldset");

        expect(component).toContainElement(fieldset);
        expect(fieldset).toContainElement(buildingInput);
        expect(fieldset).toContainElement(postcodeInput);
        expect(component).toContainElement(button);
        expect(component.querySelector("label[for='postcode']")).toHaveTextContent(content.i18n.postcodeLabel);
        expect(button).toHaveAttribute("type", "button");
    });

    it("should render a 'Enter an international address' link", () => {
        const { component, internationalLink } = createSearch();
        
        expect(component).toContainElement(internationalLink);
    });

    it("should call 'onInternationalEntryRequested' when the international link is clicked", () => {
        const { internationalLink, onInternationalEntryRequested } = createSearch();
        internationalLink?.click();
        expect(onInternationalEntryRequested).toHaveBeenCalled();
    });

    it("should show a required error and not search when postcode is empty", () => {
        const { component, button, searchOptions, content } = createSearch();

        button?.click();

        expect(component.querySelector("#postcode-error")).toHaveTextContent(`Error: ${content.i18n.postcodeRequiredErrorMessage}`);
        expect(searchOptions).not.toHaveBeenCalled();
    });

    it("should show a format error and not search for an invalid postcode", () => {
        const { component, searchOptions: onSearch, postcodeInput, button, content } = createSearch();
        postcodeInput!.value = "not-a-postcode";

        button?.click();

        expect(component.querySelector("#postcode-error")).toHaveTextContent(
            `Error: ${content.i18n.postcodePatternErrorMessage}`
        );
        expect(onSearch).not.toHaveBeenCalled();
    });

    

    it("should search with a normalised postcode while preserving input text", () => {
        const { postcodeInput, button, searchOptions } = createSearch();
        postcodeInput!.value = "sw1a2aa";

        button!.click();

        expect(searchOptions).toHaveBeenCalledWith("SW1A 2AA");

        expect(postcodeInput).toHaveValue("sw1a2aa");
    });

    it("should return all addresses when building name or number is empty", async () => {
        const { postcodeInput, button, searchOptions, onSearchSuccess } = createSearch();
        const addresses = [
            { UPRN: "1", UDPRN: "1", ADDRESS: "1 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "1" },
            { UPRN: "2", UDPRN: "2", ADDRESS: "2 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "2" }
        ];
        searchOptions.mockResolvedValue(addresses);
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        await Promise.resolve();

        expect(onSearchSuccess).toHaveBeenCalledWith(addresses, { buildingName: "", postcode: "SW1A 2AA" });
        expect(button).not.toBeDisabled();
    });

    it("building input should contain autocomplete attribute", () => {
        const { buildingInput } = createSearch();
        expect(buildingInput).toHaveAttribute("autocomplete", "address-line1");
    });

    it("postcode input should contain autocomplete attribute", () => {
        const { postcodeInput } = createSearch();
        expect(postcodeInput).toHaveAttribute("autocomplete", "postal-code");
    });

    it("building input and postcode input are provided to onSearchSuccess function", async() => {
        const { buildingInput, postcodeInput, button, onSearchSuccess, searchOptions } = createSearch();
        const addresses = [
            { UPRN: "1", UDPRN: "1", ADDRESS: "10 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "10" },
            { UPRN: "2", UDPRN: "2", ADDRESS: "11 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "11" }
        ];
        searchOptions.mockResolvedValue(addresses);
        buildingInput!.value = "10";
        postcodeInput!.value = "sw1a2aa";

        button!.click();
        await Promise.resolve();

        expect(onSearchSuccess).toHaveBeenCalledWith([addresses[0]], { buildingName: "10", postcode: "SW1A 2AA" });
        expect(button).not.toBeDisabled();
    });
    
    it("should return all addresses matching the building number", async () => {
        const { buildingInput, postcodeInput, button, searchOptions, onSearchSuccess } = createSearch();
        const addresses = [
            { UPRN: "1", UDPRN: "1", ADDRESS: "1 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "1" },
            { UPRN: "2", UDPRN: "2", ADDRESS: "1 Station Road", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "1" },
            { UPRN: "3", UDPRN: "3", ADDRESS: "2 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "2" }
        ];
        searchOptions.mockResolvedValue(addresses);
        buildingInput!.value = "1";
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        await Promise.resolve();

        expect(onSearchSuccess).toHaveBeenCalledWith([addresses[0], addresses[1]], { buildingName: "1", postcode: "SW1A 2AA" });
        expect(button).not.toBeDisabled();
    });

    it("should show an error when no addresses match the building", async () => {
        const { buildingInput, postcodeInput, button, searchOptions, onSearchSuccess, component, content } = createSearch();
        searchOptions.mockResolvedValue([
            { UPRN: "1", UDPRN: "1", ADDRESS: "2 High Street", POST_TOWN: "London", POSTCODE: "SW1A 2AA", BUILDING_NUMBER: "2" }
        ]);
        buildingInput!.value = "1";
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        await Promise.resolve();

        expect(component.querySelector("#address-search-fieldset-error")).toHaveTextContent(
            `Error: ${content.i18n.addressNotFoundMessage}`
        );
        expect(onSearchSuccess).not.toHaveBeenCalled();
        expect(button).not.toBeDisabled();
    });

    it("should show an error when address search fails", async () => {
        const { postcodeInput, button, searchOptions, onSearchSuccess, component, content } = createSearch();
        searchOptions.mockRejectedValue(new Error("search failed"));
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        await Promise.resolve();

        expect(component.querySelector("#address-search-fieldset-error")).toHaveTextContent(
            `Error: ${content.i18n.serviceUnavailableMessage}`
        );
        expect(onSearchSuccess).not.toHaveBeenCalled();
        expect(button).not.toBeDisabled();
    });

    it("has a fieldset with the 'data-address-lookup-submit-error-anchor' attribute", () => {
		const { component } = createSearch();
		const formGroup = component.querySelector(".govuk-form-group");
		expect(formGroup).toHaveAttribute("data-address-lookup-submit-error-anchor");
	});

    it.each(["building", "postcode"])("searches on Enter from %s without default submission", fieldId => {
        const { component, postcodeInput, searchOptions } = createSearch();
        postcodeInput!.value = "sw1a2aa";
        const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });

        component.querySelector<HTMLInputElement>(`#${fieldId}`)!.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
        expect(searchOptions).toHaveBeenCalledTimes(1);
        expect(searchOptions).toHaveBeenCalledWith("SW1A 2AA");
    });

    it("keeps the button disabled until the pending search settles", async () => {
        const { postcodeInput, button, searchOptions } = createSearch();
        let completeSearch!: (addresses: AddressSearchResult[]) => void;
        const pending = new Promise<AddressSearchResult[]>(resolve => { completeSearch = resolve; });
        searchOptions.mockReturnValueOnce(pending);
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        expect(button).toBeDisabled();
        completeSearch([]);
        await pending;

        expect(button).not.toBeDisabled();
    });

    it("clears the postcode validation error after correcting the input", async () => {
        const { component, postcodeInput, button, searchOptions, onSearchSuccess } = createSearch();
        button!.click();
        expect(component.querySelector("#postcode-error")).not.toBeNull();
        const addresses: AddressSearchResult[] = [{
            UPRN: "1", UDPRN: "1", ADDRESS: "1 High Street", POSTCODE: "SW1A 2AA", POST_TOWN: "London"
        }];
        searchOptions.mockResolvedValueOnce(addresses);
        postcodeInput!.value = "SW1A 2AA";

        button!.click();
        await Promise.resolve();

        expect(component.querySelector("#postcode-error")).toBeNull();
        expect(onSearchSuccess).toHaveBeenCalledWith(addresses, { buildingName: "", postcode: "SW1A 2AA" });
    });

    it("clears a service error when a retry succeeds", async () => {
        const { component, postcodeInput, button, searchOptions, onSearchSuccess } = createSearch();
        const addresses: AddressSearchResult[] = [{
            UPRN: "1", UDPRN: "1", ADDRESS: "1 High Street", POSTCODE: "SW1A 2AA", POST_TOWN: "London"
        }];
        searchOptions.mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValueOnce(addresses);
        postcodeInput!.value = "SW1A 2AA";
        button!.click();
        await Promise.resolve();
        expect(component.querySelector("#address-search-fieldset-error")).not.toBeNull();

        button!.click();
        await Promise.resolve();

        expect(component.querySelector("#address-search-fieldset-error")).toBeNull();
        expect(onSearchSuccess).toHaveBeenCalledTimes(1);
        expect(button).not.toBeDisabled();
    });

    it("ignores Enter while an address search is already pending", async () => {
        const { postcodeInput, button, searchOptions } = createSearch();
        let completeSearch!: (addresses: AddressSearchResult[]) => void;
        const pending = new Promise<AddressSearchResult[]>(resolve => { completeSearch = resolve; });
        searchOptions.mockReturnValue(pending);
        postcodeInput!.value = "SW1A 2AA";
        button!.click();
        expect(button).toBeDisabled();

        postcodeInput!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
        completeSearch([]);
        await pending;

        expect(searchOptions).toHaveBeenCalledTimes(1);
    });
});