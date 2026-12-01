import { html, customElement, LitElement, property } from '@umbraco-cms/backoffice/external/lit';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';
import type { UmbBlockEditorCustomViewElement, UmbBlockEditorCustomViewConfiguration } from '@umbraco-cms/backoffice/block-custom-view';
import type { UmbBlockDataType } from '@umbraco-cms/backoffice/block';
import { PACKAGE_VERSION } from '../../package-version.generated';

interface ITprAddressLookupContent extends UmbBlockDataType {
    addressLookupLegend: string;
    addressLookupHint: string;
    searchLegend: string;
    buildingNameOrNumberLabel: string;
    postcodeLabel: string;
    findAddressButton: string;
    internationalManualEntryLabel: string;
}

interface ITprAddressLookupSettings extends UmbBlockDataType {
    cssClasses: string;
}

@customElement('tpr-address-lookup')
export class TprAddressLookupView extends UmbElementMixin(LitElement) implements UmbBlockEditorCustomViewElement {

    @property({ attribute: false })
    content?: ITprAddressLookupContent;

    @property({ attribute: false })
    settings?: ITprAddressLookupSettings;

    @property({ attribute: false })
    config?: UmbBlockEditorCustomViewConfiguration;

    readonly #buildingId = crypto.randomUUID();
    readonly #postcodeId = crypto.randomUUID();

    override render() {
        return html`
        <link rel="stylesheet" href="/css/govuk-umbraco-backoffice.css?v=${PACKAGE_VERSION}" />
        <a href="${this.config?.editContentPath ?? ''}" class="backoffice-block-view ${this.settings?.cssClasses ?? ''}">
            <div class="tpr-address-lookup-introduction">
                <h2 class="govuk-heading-l">${this.content?.addressLookupLegend?.trim() || 'Add address'}</h2>
                <p class="govuk-body">${this.content?.addressLookupHint?.trim() || 'Enter a building name or number and postcode to find your address'}</p>
            </div>
            <div>
                <div class="govuk-form-group">
                    <fieldset class="govuk-fieldset">
                        <legend class="govuk-fieldset__legend">${this.content?.searchLegend?.trim() || 'Search by postcode'}</legend>
                        <div class="govuk-form-group">
                            <label class="govuk-label" for="${this.#buildingId}">${this.content?.buildingNameOrNumberLabel?.trim() || 'Building name or number'}</label>
                            <input class="govuk-input govuk-input--width-20" type="text" id="${this.#buildingId}" readonly tabindex="-1" />
                        </div>
                        <div class="govuk-form-group">
                            <label class="govuk-label" for="${this.#postcodeId}">${this.content?.postcodeLabel?.trim() || 'Postcode'}</label>
                            <input class="govuk-input govuk-input--width-10" type="text" id="${this.#postcodeId}" readonly tabindex="-1" />
                        </div>
                    </fieldset>
                </div>
                <span class="govuk-button govuk-button--secondary">${this.content?.findAddressButton?.trim() || 'Find address'}</span>
                <p class="govuk-body"><span class="govuk-link">${this.content?.internationalManualEntryLabel?.trim() || 'Enter an international address'}</span></p>
            </div>
        </a>`;
    }
}

export default TprAddressLookupView;
