namespace ThePensionsRegulator.Frontend.Models
{
    public class TprSessionTimeOutModel
    {
        public required virtual SessionTimeoutContent Content { get; set; }
        public required virtual SessionTimeoutSettings Settings { get; set; }
    }
}
