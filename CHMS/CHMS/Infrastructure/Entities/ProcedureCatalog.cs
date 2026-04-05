using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class ProcedureCatalog
    {
        [Key]
        public int ProcedureId { get; set; }

        public string? Code { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }
}
