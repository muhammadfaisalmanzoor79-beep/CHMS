namespace CHMS.Models.Appointments
{
    public class CreateAppointmentRequest
    {
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public int? DepartmentId { get; set; }
        public int? ServiceId { get; set; }

        public DateTime ScheduledStart { get; set; }
        public DateTime ScheduledEnd { get; set; }

        public string? Notes { get; set; }
    }
}
