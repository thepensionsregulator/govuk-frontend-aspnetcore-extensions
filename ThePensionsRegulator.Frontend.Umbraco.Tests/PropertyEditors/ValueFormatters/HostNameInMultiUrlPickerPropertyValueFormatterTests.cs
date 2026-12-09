using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Moq;
using ThePensionsRegulator.Frontend.Services;
using ThePensionsRegulator.Frontend.Umbraco.PropertyEditors.ValueFormatters;
using ThePensionsRegulator.Umbraco.Testing;
using Umbraco.Cms.Core.Models;

namespace ThePensionsRegulator.Frontend.Umbraco.Tests.PropertyEditors.ValueFormatters
{
    public class HostNameInMultiUrlPickerPropertyValueFormatterTests
    {
        [Theory]
        [InlineData(null)]
        [InlineData("")]
        public void Preserves_links_without_a_request_hostname(string? hostName)
        {
            const string url = "https://example.tpr.local/page";
            var accessor = new HttpContextAccessor();
            if (hostName != null)
            {
                accessor.HttpContext = new DefaultHttpContext();
                accessor.HttpContext.Request.Host = new HostString(hostName);
            }
            var hostUpdater = new TprHostUpdater(Options.Create(new TprFrontendOptions()));
            var formatter = new HostNameInMultiUrlPickerPropertyValueFormatter(accessor, hostUpdater);
            var link = new Link { Url = url };
            var links = new List<Link> { new() { Url = url }, new() { Url = "/relative" } };

            var singleResult = formatter.FormatValue(link);
            var multipleResult = formatter.FormatValue(links);

            Assert.Same(link, singleResult);
            Assert.Equal(url, link.Url);
            Assert.Same(links, multipleResult);
            Assert.Equal(url, links[0].Url);
            Assert.Equal("/relative", links[1].Url);
        }

        [Theory]
        [InlineData(false)]
        [InlineData(true)]
        public void Uses_the_current_request_when_reused_after_background_formatting(bool initiallyHasRequest)
        {
            const string url = "https://example.tpr.local/page";
            var accessor = new HttpContextAccessor();
            if (initiallyHasRequest)
            {
                accessor.HttpContext = new DefaultHttpContext();
                accessor.HttpContext.Request.Host = new HostString("www.initial.tpr.gov.uk");
            }
            var hostUpdater = new TprHostUpdater(Options.Create(new TprFrontendOptions()));
            var formatter = new HostNameInMultiUrlPickerPropertyValueFormatter(accessor, hostUpdater);

            accessor.HttpContext = null;
            Assert.Equal(url, Assert.IsType<Link>(formatter.FormatValue(new Link { Url = url })).Url);

            accessor.HttpContext = new DefaultHttpContext();
            accessor.HttpContext.Request.Host = new HostString("www.first.tpr.gov.uk");
            Assert.Equal("https://example.first.tpr.gov.uk/page",
                Assert.IsType<Link>(formatter.FormatValue(new Link { Url = url })).Url);

            accessor.HttpContext = new DefaultHttpContext();
            accessor.HttpContext.Request.Host = new HostString("www.second.tpr.gov.uk");
            var links = new List<Link> { new() { Url = url }, new() { Url = "/relative" } };
            var result = Assert.IsType<List<Link>>(formatter.FormatValue(links));
            Assert.Equal("https://example.second.tpr.gov.uk/page", result[0].Url);
            Assert.Equal("/relative", result[1].Url);

            accessor.HttpContext = null;
            Assert.Equal(url, Assert.IsType<Link>(formatter.FormatValue(new Link { Url = url })).Url);
        }

        [Fact]
        public void Accepts_Link_as_input_and_replaces_link()
        {
            // Arrange
            var input = new Link { Url = "https://example.org" };
            var expected = "https://example.com";

            using var context = new UmbracoTestContext();
            var accessor = new Mock<IHttpContextAccessor>();
            accessor.Setup(x => x.HttpContext).Returns(context.HttpContext.Object);

            var hostUpdater = new Mock<IContextAwareHostUpdater>();
            hostUpdater.Setup(x => x.UpdateHost("https://example.org", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");

            var formatter = new HostNameInMultiUrlPickerPropertyValueFormatter(accessor.Object, hostUpdater.Object);

            // Act
            var result = formatter.FormatValue(input);

            // Assert
            Assert.Equal(expected, ((Link?)result)?.Url);
        }

        [Fact]
        public void Accepts_List_of_Link_as_input_and_replaces_all_links()
        {
            // Arrange
            var input = new List<Link> {
                new Link { Url = "https://example.org" },
                new Link { Url = "https://example.net" }
            };
            var expected = "https://example.com";

            using var context = new UmbracoTestContext();
            var accessor = new Mock<IHttpContextAccessor>();
            accessor.Setup(x => x.HttpContext).Returns(context.HttpContext.Object);

            var hostUpdater = new Mock<IContextAwareHostUpdater>();
            hostUpdater.Setup(x => x.UpdateHost("https://example.org", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");
            hostUpdater.Setup(x => x.UpdateHost("https://example.net", context.HttpContext.Object.Request.Host.Host)).Returns("https://example.com");

            var formatter = new HostNameInMultiUrlPickerPropertyValueFormatter(accessor.Object, hostUpdater.Object);

            // Act
            var results = formatter.FormatValue(input);

            // Assert
            var links = results as IEnumerable<Link>;
            Assert.NotNull(links);
            foreach (var result in links!)
            {
                Assert.Equal(expected, ((Link?)result)?.Url);
            }
        }
    }
}
