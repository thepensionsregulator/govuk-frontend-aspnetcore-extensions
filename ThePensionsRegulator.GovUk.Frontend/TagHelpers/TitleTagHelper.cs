using GovUk.Frontend.AspNetCore;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Options;
using System.Diagnostics.CodeAnalysis;

namespace ThePensionsRegulator.GovUk.Frontend.TagHelpers
{
    /// <summary>
    /// <see cref="ITagHelper"/> implementation targeting &lt;title&gt; elements.
    /// </summary>
    [HtmlTargetElement("title")]
    public class TitleTagHelper : TagHelper
    {
        private const string DefaultErrorPrefix = "Error:";
        private const string ErrorPrefixAttributeName = "error-prefix";

        private readonly GovUkFrontendOptions _options;
        private readonly IStringLocalizer<TitleTagHelper>? _localizer;

        private string? _errorPrefix;

        /// <summary>
        /// Creates a new <see cref="TitleTagHelper"/>.
        /// </summary>
        public TitleTagHelper(IOptions<GovUkFrontendOptions> optionsAccessor, IStringLocalizer<TitleTagHelper>? localizer = null)
        {
            _options = Guard.ArgumentNotNull(nameof(optionsAccessor), optionsAccessor).Value;
            _localizer = localizer;
        }

        /// <summary>
        /// The prefix to add to the <c>title</c> when the page has errors.
        /// </summary>
        /// <remarks>
        ///  The default is a localized value for <c>Error:</c>.
        /// </remarks>
        [HtmlAttributeName(ErrorPrefixAttributeName)]
        public string? ErrorPrefix
        {
            get => _errorPrefix;
            set => _errorPrefix = value;
        }

        /// <summary>
        /// Gets the <see cref="ViewContext"/> of the executing view.
        /// </summary>
        [HtmlAttributeNotBound]
        [ViewContext]
        [DisallowNull]
        public ViewContext? ViewContext { get; set; }
        /// <inheritdoc/>
        public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
        {
            await base.ProcessAsync(context, output);

            var resolvedPrefix = ResolveErrorPrefix();

            if (_options.PrependErrorToTitle && !string.IsNullOrEmpty(resolvedPrefix))
            {
                if (!ViewContext!.ModelState.IsValid)
                {
                    output.PreContent.Clear();
                    output.PreContent.Append(resolvedPrefix);
                    output.Attributes.SetAttribute("data-govuk-error-prefix", resolvedPrefix);
                }

                // Lets client-side validation use the localised prefix even when the page loaded without errors
                var meta = new TagBuilder("meta");
                meta.Attributes["name"] = "govuk-error-prefix";
                meta.Attributes["content"] = resolvedPrefix;
                output.PostElement.AppendHtml(meta.RenderSelfClosingTag());
            }
        }

        private string? ResolveErrorPrefix()
        {
            var errorPrefix = ErrorPrefix ?? _localizer?[DefaultErrorPrefix].Value ?? DefaultErrorPrefix;

            if (string.IsNullOrEmpty(errorPrefix))
            {
                return errorPrefix;
            }

            return errorPrefix.EndsWith(' ') ? errorPrefix : errorPrefix + " ";
        }
    }
}
