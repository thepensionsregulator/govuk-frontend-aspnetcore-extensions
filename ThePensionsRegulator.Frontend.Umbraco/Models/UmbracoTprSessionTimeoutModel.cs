using Microsoft.AspNetCore.Html;
using System.Diagnostics.CodeAnalysis;
using ThePensionsRegulator.Frontend.Models;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Blocks;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.Strings;
using Umbraco.Extensions;

namespace ThePensionsRegulator.Frontend.Umbraco.Models
{
    public class UmbracoTprSessionTimeoutModel : TprSessionTimeOutModel
    {
        [SetsRequiredMembers]
        public UmbracoTprSessionTimeoutModel(IPublishedElement settings, IPublishedValueFallback publishedValueFallback, TprSessionTimeoutSettings applicationSettings)
        {
            ArgumentNullException.ThrowIfNull(settings);
            ArgumentNullException.ThrowIfNull(publishedValueFallback);
            ArgumentNullException.ThrowIfNull(applicationSettings);

            var primaryActionText = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionText);
            var primaryActionUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionUrl)?.Url;

            var secondaryActionText = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionText);
            var secondaryActionUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionUrl)?.Url;

            var sessionExtensionSuccessMessage = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionSuccessMessage);
            var sessionExtensionFailureMessage = settings.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionFailureMessage);

            Content = new()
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


            Settings = applicationSettings;
            Settings.ExpiryUrl = settings.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExpiryUrl)?.Url;
            Settings.SessionExtensionSuccessMessage = !string.IsNullOrWhiteSpace(sessionExtensionSuccessMessage) ? sessionExtensionSuccessMessage : Settings.SessionExtensionSuccessMessage;
            Settings.SessinExtensionFailureMessage = !string.IsNullOrWhiteSpace(sessionExtensionFailureMessage) ? sessionExtensionFailureMessage : Settings.SessinExtensionFailureMessage;
        }

        public static IEnumerable<UmbracoTprSessionTimeoutModel> CreateMessages(IPublishedElement settings, IPublishedValueFallback publishedValueFallback, TprSessionTimeoutSettings applicationSettings)
        {
            ArgumentNullException.ThrowIfNull(settings);
            ArgumentNullException.ThrowIfNull(publishedValueFallback);
            ArgumentNullException.ThrowIfNull(applicationSettings);

            var blocks = settings.Value<BlockListModel>(publishedValueFallback, TprPropertyAliases.SessionTimeoutMessagesBlockList);
            if (blocks == null || !blocks.Any()) throw new InvalidOperationException("At least one session timeout message must be configured in Umbraco.");

            return blocks.Select(block => new UmbracoTprSessionTimeoutModel(block.Content, publishedValueFallback, applicationSettings)).ToList();
        }
    }
}
