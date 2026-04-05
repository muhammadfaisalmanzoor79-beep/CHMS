using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class DiagnosisCatalog
    {
        [Key]
        public int DiagnosisId { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }
}
