using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Prescription : TenantEntity
    {
        [Key]
        public int PrescriptionId { get; set; }
        public Clinic Clinic { get; set; } = null!;

        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        public int DoctorId { get; set; }
        public User Doctor { get; set; } = null!;

        public int? VisitId { get; set; }
        public Visit? Visit { get; set; }

        public DateTime IssueDate { get; set; }
        public string? Notes { get; set; }

        public ICollection<PrescriptionItem> Items { get; set; } = new List<PrescriptionItem>();
    }
}
