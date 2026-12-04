using Microsoft.AspNetCore.Html;

namespace ThePensionsRegulator.Frontend.Models
{
    public class TprSessionTimeoutContent
    {
        public virtual string? MessageKey { get; set; }
        public virtual string? Title { get; set; }
        public virtual string? Message { get; set; }
        public virtual IHtmlContent? MessageHtml { get; set; }
        public virtual bool DisplayPrimaryAction { get; set; }
        public virtual string? PrimaryActionText { get; set; }
        public virtual string? PrimaryActionUrl { get; set; }
        public virtual bool DisplaySecondaryAction { get; set; }
        public virtual string? SecondaryActionText { get; set; }
        public virtual string? SecondaryActionUrl { get; set; }
    }
}
