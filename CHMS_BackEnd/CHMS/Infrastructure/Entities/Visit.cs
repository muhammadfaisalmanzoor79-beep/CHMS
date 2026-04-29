using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Visit : TenantEntity
    {
        [Key]
        public int VisitId { get; set; }
        public Clinic Clinic { get; set; } = null!;

        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        public int DoctorId { get; set; }
        public User Doctor { get; set; } = null!;

        public int? AppointmentId { get; set; }
        public Appointment? Appointment { get; set; }

        public DateTime VisitDate { get; set; }

        public string? ChiefComplaint { get; set; }
        public string? HistoryOfPresentIllness { get; set; }
        public string? PastMedicalHistory { get; set; }
        public string? MedicationsHistory { get; set; }
        public string? Allergies { get; set; }
        public string? PhysicalExamination { get; set; }
        public string? Assessment { get; set; }
        public string? Plan { get; set; }

        public bool IsSigned { get; set; }
        public DateTime? SignedAt { get; set; }
        public int? SignedByUserId { get; set; }
        public User? SignedByUser { get; set; }
    }
}
