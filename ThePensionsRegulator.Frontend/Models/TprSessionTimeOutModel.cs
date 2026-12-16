namespace ThePensionsRegulator.Frontend.Models
{
    public class TprSessionTimeOutModel
    {
        public required virtual TprSessionTimeoutContent Content { get; set; } 
        public required virtual TprSessionTimeoutSettings Settings { get; set; } 
    }
}
