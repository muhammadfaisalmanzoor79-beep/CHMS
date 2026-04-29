using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Appointment : TenantEntity
    {
        [Key]
        public int AppointmentId { get; set; }

        public Clinic Clinic { get; set; } = null!;

        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        public int DoctorId { get; set; }
        public User Doctor { get; set; } = null!;

        public int? DepartmentId { get; set; }
        public Department? Department { get; set; }

        public int? ServiceId { get; set; }
        public ClinicService? Service { get; set; }

        public DateTime ScheduledStart { get; set; }
        public DateTime ScheduledEnd { get; set; }

        public string Status { get; set; } = string.Empty;  // Scheduled, CheckedIn, etc.
        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }

        public string? CancellationReason { get; set; }
        public string? Notes { get; set; }
    }
}
