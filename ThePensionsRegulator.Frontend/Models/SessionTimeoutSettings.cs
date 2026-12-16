using System;

namespace ThePensionsRegulator.Frontend.Models
{
    public class TprSessionTimeoutSettings
    {
        public TimeSpan RemainingTime { get; set; }
        public TimeSpan ExtensionLength { get; set; }
        public TimeSpan WarningBeforeExpiry { get; set; }
        public string? ExpiryUrl { get; set; }
        public string SessionExtensionSuccessMessage { get; set; } = "Session has been extended";
        public string SessinExtensionFailureMessage { get; set; } = "Session failed to extend";            
    }
}
