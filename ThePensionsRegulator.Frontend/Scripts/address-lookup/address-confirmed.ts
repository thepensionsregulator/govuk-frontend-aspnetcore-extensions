import { AddressFieldKey, AddressFields, AddressLookupContent, ConfirmedAddress, CountryOption } from "./types";
import { createButton } from "/ThePensionsRegulator.GovUk.Frontend/js/govuk-components/button.js";

export interface ConfirmedAddressOptions {
    address: ConfirmedAddress;
    fields: AddressFields;
    content: AddressLookupContent;
    countries?: CountryOption[];
    onBackToSearchRequested?: () => void;
}

export function renderConfirmedAddress(options: ConfirmedAddressOptions): HTMLElement {
    const div = document.createElement("div");

    div.appendChild(createAddressParagraph(options.address));
    createHiddenAddressInputs(options.address, options.fields, options.countries).forEach(input => div.appendChild(input));

    if (options.onBackToSearchRequested){
        const backToSearchButton = createButton({labelText: options.content.i18n.changeAddressLabel, type: "button", variant: "secondary" });
        backToSearchButton.addEventListener("click", handleBackToSearch);
        div.appendChild(backToSearchButton);
    }

    return div;

    function handleBackToSearch(event: Event): void {
        event.preventDefault();
        if (!options.onBackToSearchRequested) { return; }
        options.onBackToSearchRequested();
    }
}

function createAddressParagraph(address: ConfirmedAddress): HTMLParagraphElement {
    const paragraph = document.createElement("p");
    paragraph.classList.add("govuk-body");
    paragraph.classList.add("confirmed-address");
    paragraph.tabIndex = -1;
    const context = document.createElement("span");
    context.classList.add("govuk-visually-hidden");
    context.textContent = "Confirmed address: ";
    paragraph.appendChild(context);

    const filteredAddress = [
        address.addressLine1,
        address.addressLine2,
        address.addressLine3,
        address.postTown,
        address.postCounty,
        ...(address.countryId !== "GB" && address.countryName ? [address.countryName] : []),
        address.postcode
    ].filter(line => line !== undefined).filter(line => line !== "");

    filteredAddress.forEach((addressLine, index) => {
        if (addressLine === address.postcode) {
            paragraph.appendChild(document.createTextNode(addressLine));
        } else {
            const titleCase = toTitleCase(addressLine);
            paragraph.appendChild(document.createTextNode(titleCase));
        }
        if (index < filteredAddress.length - 1) {
            paragraph.appendChild(document.createElement("br"));
        }
    });

    return paragraph;
}

function createHiddenAddressInputs(address: ConfirmedAddress, fields: AddressFields, countries?: CountryOption[]) : HTMLInputElement[] {
    const inputs: HTMLInputElement[] = [];
    (Object.keys(fields) as AddressFieldKey[]).forEach(key => {
        const field = fields[key];
        if (key == "countryId") {
            const countryIdValue = address[key] ?? getDefaultCountryId(countries);
            const countryInput = createHiddenInput(key, field?.name ?? key, countryIdValue)
            inputs.push(countryInput);
        }
        else if (field && address[key]) {
            let inputValue = address[key] ?? "";
            if (key !== "postcode" && key !== "uprn") {
                inputValue = toTitleCase(inputValue);
            }
            const input = createHiddenInput(key, field.name, inputValue)
            inputs.push(input);
        }
    });
    return inputs;
}

function getDefaultCountryId(countries? : CountryOption[]) : string {
    const defaultCountryCode = "GB";
    if (!countries || countries.length === 0) {
        return defaultCountryCode;
    } 

    const countryId = countries.find(c => c.name === "United Kingdom" || c.name === "UK");

    return countryId?.value ?? defaultCountryCode;
}

function createHiddenInput(key: string, name: string, value: string): HTMLInputElement {
    const input = document.createElement("input");
    input.type = "hidden";
    input.id = key;
    input.name = name;
    input.value = value ?? "";
    return input;
}

function toTitleCase(text: string): string {
    if (!text) return text;
    return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}