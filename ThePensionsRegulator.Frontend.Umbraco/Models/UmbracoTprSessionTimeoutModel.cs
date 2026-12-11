using Microsoft.AspNetCore.Html;
using ThePensionsRegulator.Frontend.Models;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.Strings;
using Umbraco.Extensions;

namespace ThePensionsRegulator.Frontend.Umbraco.Models
{
    public class UmbracoTprSessionTimeoutModel : TprSessionTimeOutModel
    {
        private TprSessionTimeoutContent _sessionTimeoutContent;
        private TprSessionTimeoutSettings _sessionTimoutSettings;

        public UmbracoTprSessionTimeoutModel(IPublishedContent settings, IPublishedValueFallback publishedValueFallback)
        {
            ArgumentNullException.ThrowIfNull(settings);
            ArgumentNullException.ThrowIfNull(publishedValueFallback);

            var primaryActionText = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionText);
            var primaryActionUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionUrl)?.Url;

            var secondaryActionText = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionText);
            var secondaryActionUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionUrl)?.Url;

            var sessionExtensionSuccessMessage = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionSuccessMessage);
            var sessionExtensionFailureMessage = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionFailureMessage);

            _sessionTimeoutContent = new()
            {
                MessageKey = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutMessageKey),
                Title = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutTitle),
                MessageHtml = new HtmlString(settings.Value<IHtmlEncodedString>(publishedValueFallback, TprPropertyAliases.SessionTimeoutContent)?.ToHtmlString()),
                DisplayPrimaryAction = !string.IsNullOrWhiteSpace(primaryActionText) && !string.IsNullOrWhiteSpace(primaryActionUrl),
                PrimaryActionText = primaryActionText,
                PrimaryActionUrl = primaryActionUrl,
                DisplaySecondaryAction = !string.IsNullOrWhiteSpace(secondaryActionText) && !string.IsNullOrWhiteSpace(secondaryActionUrl),
                SecondaryActionText = secondaryActionText,
                SecondaryActionUrl = secondaryActionUrl
            };

            _sessionTimoutSettings = new()
            {
                ExpiryUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExpiryUrl)?.Url,
                SessionExtensionSuccessMessage = !string.IsNullOrWhiteSpace(sessionExtensionSuccessMessage) ? sessionExtensionSuccessMessage : new TprSessionTimeoutSettings().SessionExtensionSuccessMessage,
                SessinExtensionFailureMessage = !string.IsNullOrWhiteSpace(sessionExtensionFailureMessage) ? sessionExtensionFailureMessage : new TprSessionTimeoutSettings().SessinExtensionFailureMessage
            };
        }

        public required override TprSessionTimeoutContent Content
        {
            get => _sessionTimeoutContent!;
            set => _sessionTimeoutContent = value;
        }

        public required override TprSessionTimeoutSettings Settings
        {
            get => _sessionTimoutSettings!;
            set => _sessionTimoutSettings = value;
        }
    }
}
