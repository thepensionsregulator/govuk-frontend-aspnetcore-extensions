using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Moq;
using ThePensionsRegulator.Frontend.Services;
using ThePensionsRegulator.Frontend.Umbraco.PropertyEditors.ValueFormatters;
using ThePensionsRegulator.Umbraco.Testing;
using Umbraco.Cms.Core.Strings;

namespace ThePensionsRegulator.Frontend.Umbraco.Tests.PropertyEditors.ValueFormatters
{
    public class HostNameInRichTextEditorPropertyValueFormatterTests
    {
        [Theory]
        [InlineData(null)]
        [InlineData("")]
        public void Preserves_links_without_a_request_hostname(string? hostName)
        {
            const string input = "<p><a href='https://example.tpr.local/page'>Example &amp; text</a></p>";
            var accessor = new HttpContextAccessor();
            if (hostName != null)
            {
                accessor.HttpContext = new DefaultHttpContext();
                accessor.HttpContext.Request.Host = new HostString(hostName);
            }
            var hostUpdater = new TprHostUpdater(Options.Create(new TprFrontendOptions()));
            var formatter = new HostNameInRichTextEditorPropertyValueFormatter(accessor, hostUpdater);

            var stringResult = formatter.FormatValue(input);
            var encodedResult = formatter.FormatValue(new HtmlEncodedString(input));

            Assert.Equal(input, Assert.IsType<HtmlEncodedString>(stringResult).ToHtmlString());
            Assert.Equal(input, Assert.IsType<HtmlEncodedString>(encodedResult).ToHtmlString());
        }

        [Theory]
        [InlineData(false)]
        [InlineData(true)]
        public void Uses_the_current_request_when_reused_after_background_formatting(bool initiallyHasRequest)
        {
            const string input = "<a href=\"https://example.tpr.local/page\">Example</a>";
            var accessor = new HttpContextAccessor();
            if (initiallyHasRequest)
            {
                accessor.HttpContext = new DefaultHttpContext();
                accessor.HttpContext.Request.Host = new HostString("www.initial.tpr.gov.uk");
            }
            var hostUpdater = new TprHostUpdater(Options.Create(new TprFrontendOptions()));
            var formatter = new HostNameInRichTextEditorPropertyValueFormatter(accessor, hostUpdater);

            accessor.HttpContext = null;
            Assert.Equal(input, Assert.IsType<HtmlEncodedString>(formatter.FormatValue(input)).ToHtmlString());

            accessor.HttpContext = new DefaultHttpContext();
            accessor.HttpContext.Request.Host = new HostString("www.first.tpr.gov.uk");
            Assert.Equal("<a href=\"https://example.first.tpr.gov.uk/page\">Example</a>",
                Assert.IsType<HtmlEncodedString>(formatter.FormatValue(input)).ToHtmlString());

            accessor.HttpContext = new DefaultHttpContext();
            accessor.HttpContext.Request.Host = new HostString("www.second.tpr.gov.uk");
            Assert.Equal("<a href=\"https://example.second.tpr.gov.uk/page\">Example</a>",
                Assert.IsType<HtmlEncodedString>(formatter.FormatValue(input)).ToHtmlString());

            accessor.HttpContext = null;
            Assert.Equal(input, Assert.IsType<HtmlEncodedString>(formatter.FormatValue(input)).ToHtmlString());
        }

        [Fact]
        public void Accepts_string_or_HtmlEncodedString_as_input_and_replaces_links()
        {
            // Arrange
            const string INPUT = "<p><a href=\"https://example.org\">Example</a><a href=\"https://example.org\">Example</a></p>";
            const string EXPECTED = "<p><a href=\"https://example.com\">Example</a><a href=\"https://example.com\">Example</a></p>";

            using var context = new UmbracoTestContext();
            var accessor = new Mock<IHttpContextAccessor>();
            accessor.Setup(x => x.HttpContext).Returns(context.HttpContext.Object);

            var hostUpdater = new Mock<IContextAwareHostUpdater>();
            hostUpdater.Setup(x => x.UpdateHost("https://example.org", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");

            var formatter = new HostNameInRichTextEditorPropertyValueFormatter(accessor.Object, hostUpdater.Object);

            // Act
            var resultOfString = formatter.FormatValue(INPUT);
            var resultOfHtmlEncodedString = formatter.FormatValue(new HtmlEncodedString(INPUT));

            // Assert
            Assert.Equal(EXPECTED, ((HtmlEncodedString)resultOfString)?.ToHtmlString());
            Assert.Equal(EXPECTED, ((HtmlEncodedString)resultOfHtmlEncodedString)?.ToHtmlString());
        }

        [Fact]
        public void Ignores_anchor_link_targets()
        {
            // Arrange
            const string INPUT = "<p><a id='some-id'>Example</a></p>";

            using var context = new UmbracoTestContext();
            var accessor = new Mock<IHttpContextAccessor>();
            accessor.Setup(x => x.HttpContext).Returns(context.HttpContext.Object);

            var hostUpdater = new Mock<IContextAwareHostUpdater>();
            hostUpdater.Setup(x => x.UpdateHost("https://example.org", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");

            var formatter = new HostNameInRichTextEditorPropertyValueFormatter(accessor.Object, hostUpdater.Object);

            // Act
            var result = formatter.FormatValue(INPUT);

            // Assert
            Assert.Equal(INPUT, ((HtmlEncodedString)result)?.ToHtmlString());
        }

        [Theory]
        [InlineData("")]
        [InlineData(" ")]
        [InlineData("  ")]
        public void Ignores_empty_href(string hrefValue)
        {
            // Arrange
            string INPUT = $"<p><a href='{hrefValue}'>Example</a></p>";

            using var context = new UmbracoTestContext();
            var accessor = new Mock<IHttpContextAccessor>();
            accessor.Setup(x => x.HttpContext).Returns(context.HttpContext.Object);

            var hostUpdater = new Mock<IContextAwareHostUpdater>();
            hostUpdater.Setup(x => x.UpdateHost("", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");

            var formatter = new HostNameInRichTextEditorPropertyValueFormatter(accessor.Object, hostUpdater.Object);

            // Act
            var result = formatter.FormatValue(INPUT);

            // Assert
            Assert.Equal(INPUT, ((HtmlEncodedString)result)?.ToHtmlString());
        }
    }
}
