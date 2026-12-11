using Microsoft.AspNetCore.Html;
using ThePensionsRegulator.Frontend.Models;
using ThePensionsRegulator.Frontend.Umbraco;
using ThePensionsRegulator.Umbraco.Core.Blocks;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.Strings;

namespace GovUk.Frontend.Umbraco.ExampleApp.Services
{
    public static class SessionTimeoutDemoMessages
    {
        public static List<TprSessionTimeOutModel> GetMessages(IPublishedContent? settings, IPublishedValueFallback publishedValueFallback)
        {
            var messages = new List<TprSessionTimeOutModel>();
            var variants = settings?.Value<OverridableBlockListModel>(publishedValueFallback, TprPropertyAliases.SessionTimeoutMessagesBlockList);
            if (variants == null)
            {
                return messages;
            }

            foreach (var variant in variants)
            {
                var content = variant?.Content;
                if (content == null) { continue; }

                var richText = content.Value<IHtmlEncodedString>(publishedValueFallback, TprPropertyAliases.SessionTimeoutContent);
                var primaryActionText = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionText);
                var secondaryActionText = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionText);
                var primaryActionLink = content.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutPrimaryActionUrl);
                var secondaryActionLink = content.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutSecondaryActionUrl);
                var expiryUrl = content.Value<Link>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExpiryUrl);
                var sessionExtensionSuccessMessage = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionSuccessMessage);
                var sessionExtensionFailureMessage = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutExtensionFailureMessage);

                messages.Add(new TprSessionTimeOutModel
                {
                    Content = new()
                    {
                        MessageKey = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutMessageKey),
                        Title = content.Value<string>(publishedValueFallback, TprPropertyAliases.SessionTimeoutTitle),
                        MessageHtml = richText is null ? null : new HtmlString(richText.ToHtmlString()),
                        DisplayPrimaryAction = !string.IsNullOrWhiteSpace(primaryActionText),
                        PrimaryActionText = primaryActionText,
                        PrimaryActionUrl = !string.IsNullOrWhiteSpace(primaryActionLink?.Url) ? primaryActionLink.Url : "/extend-session",
                        DisplaySecondaryAction = !string.IsNullOrWhiteSpace(secondaryActionText),
                        SecondaryActionText = secondaryActionText,
                        SecondaryActionUrl = secondaryActionLink?.Url
                    },
                    Settings = new()
                    {
                        RemainingTime = TimeSpan.FromSeconds(125),
                        ExtensionLength = TimeSpan.FromMinutes(3),
                        WarningBeforeExpiry = TimeSpan.FromMinutes(2),
                        ExpiryUrl = expiryUrl?.Url,
                        SessionExtensionSuccessMessage = !string.IsNullOrWhiteSpace(sessionExtensionSuccessMessage) ? sessionExtensionSuccessMessage : new TprSessionTimeoutSettings().SessionExtensionSuccessMessage,
                        SessinExtensionFailureMessage = !string.IsNullOrWhiteSpace(sessionExtensionFailureMessage) ? sessionExtensionFailureMessage : new TprSessionTimeoutSettings().SessinExtensionFailureMessage 
                    }
                });
            }

            return messages;
        }
    }
}
