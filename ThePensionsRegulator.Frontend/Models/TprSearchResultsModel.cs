namespace ThePensionsRegulator.Frontend.Models
{
    public class TprSearchResultsModel
    {
        public string PopularContentUrl { get; set; } = "";
        public string ContentByIdUrl { get; set; } = "";
        public string SearchContentUrl { get; set; } = "";
        public List<KeyValuePair<string, string>>? FooterLinksNameAndUrl { get; set; }
        public string? Title { get; set; }
        public int HeadingLevel { get; set; } = 2;
        public string HeadingClass { get; set; } = "govuk-heading-m";
    }
}
