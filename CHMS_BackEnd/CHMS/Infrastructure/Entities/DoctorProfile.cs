using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class DoctorProfile : TenantEntity
    {
        [Key]
        public int DoctorProfileId { get; set; }

        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public Clinic Clinic { get; set; } = null!;

        public int? DepartmentId { get; set; }
        public Department? Department { get; set; }

        public string? Specialization { get; set; }
        public string? LicenseNumber { get; set; }

        public int ConsultationDurationMinutes { get; set; }
        public bool IsActive { get; set; }
    }

}
