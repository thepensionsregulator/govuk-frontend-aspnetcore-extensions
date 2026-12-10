using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;
using System.ComponentModel.DataAnnotations;

namespace ThePensionsRegulator.GovUk.Frontend.Validation
{
    /// <summary>Specifies that a data field value must be a UK postcode</summary>
    /// <remarks>
    /// <a href="https://design-system.service.gov.uk/patterns/addresses/#allow-different-postcode-formats">GOV.UK guidance on postcode validation</a> says 
    /// you should let users enter postcodes that contain:
    /// 
    /// - upper and lower case letters
    /// - no spaces
    /// - additional spaces at the beginning, middle or end
    /// - punctuation like hyphens, brackets, dashes and full stops
    /// </remarks>
    public class UkPostcodeAttribute : RegularExpressionAttribute, IClientModelValidator
    {
        private const string ALLOWED_PUNCTUATION = @"()-."; // can't allow n-dash here as the regex stops working 
        private const string ALLOWED_PUNCTUATION_OR_WHITESPACE = $@"[\s{ALLOWED_PUNCTUATION}]*";

        public UkPostcodeAttribute() : base($@"^{ALLOWED_PUNCTUATION_OR_WHITESPACE}[A-Za-z{ALLOWED_PUNCTUATION}]{{1,2}}{ALLOWED_PUNCTUATION_OR_WHITESPACE}[0-9{ALLOWED_PUNCTUATION}]{{1,2}}{ALLOWED_PUNCTUATION_OR_WHITESPACE}[A-Za-z{ALLOWED_PUNCTUATION}]?{ALLOWED_PUNCTUATION_OR_WHITESPACE}[0-9{ALLOWED_PUNCTUATION}]{ALLOWED_PUNCTUATION_OR_WHITESPACE}[ABDEFGHJLNPQRSTUWXYZabdefghjlnpqrstuwxyz{ALLOWED_PUNCTUATION}]{{2}}{ALLOWED_PUNCTUATION_OR_WHITESPACE}$")
        {
            ErrorMessage = "Enter a real postcode";
        }

        public void AddValidation(ClientModelValidationContext context)
        {
            ArgumentNullException.ThrowIfNull(context);

            var errorMessage = FormatErrorMessage(context.ModelMetadata.GetDisplayName());

            MergeAttribute(context.Attributes, "data-val", "true");
            MergeAttribute(context.Attributes, "data-val-ukpostcode", errorMessage);
            MergeAttribute(context.Attributes, "data-val-ukpostcode-pattern", Pattern);
        }

        private static bool MergeAttribute(IDictionary<string, string> attributes, string key, string value)
        {
            if (attributes.ContainsKey(key))
            {
                return false;
            }

            attributes.Add(key, value);
            return true;
        }
    }
}
