namespace CHMS.Models.Appointments
{
    public class UpdateAppointmentStatusRequest
    {
        public string Status { get; set; } = string.Empty;   // Scheduled, CheckedIn, InProgress, Completed, Cancelled, NoShow
        public string? CancellationReason { get; set; }
    }
}
