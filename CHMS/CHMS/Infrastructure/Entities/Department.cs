using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Department : TenantEntity
    {
        [Key]
        public int DepartmentId { get; set; }

        public Clinic Clinic { get; set; } = null!;

        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }

        public bool IsActive { get; set; }
    }
}
