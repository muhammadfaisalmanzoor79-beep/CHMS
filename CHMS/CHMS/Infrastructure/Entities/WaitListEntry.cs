using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class WaitListEntry : TenantEntity
    {
        [Key]
        public int WaitListEntryId { get; set; }
        public Clinic Clinic { get; set; } = null!;
        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;
        public int? DoctorId { get; set; }
        public User? Doctor { get; set; }
        public int? DepartmentId { get; set; }
        public Department? Department { get; set; }
        public DateTime DesiredDate { get; set; }
        public byte Priority { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }

}
