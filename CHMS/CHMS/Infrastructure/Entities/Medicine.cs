using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Medicine : TenantEntity
    {
        [Key]
        public int MedicineId { get; set; }
        public Clinic? Clinic { get; set; }

        public string Name { get; set; } = string.Empty;
        public string? GenericName { get; set; }
        public string? Strength { get; set; }
        public string? Form { get; set; }

        public bool IsActive { get; set; }
    }
}
