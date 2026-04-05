using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class ClinicService : TenantEntity
    {
        [Key]
        public int ServiceId { get; set; }
        public Clinic Clinic { get; set; } = null!;

        public int? DepartmentId { get; set; }
        public Department? Department { get; set; }

        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }

        public decimal DefaultPrice { get; set; }
        public decimal TaxPercentage { get; set; }
        public bool IsActive { get; set; }
    }
}
