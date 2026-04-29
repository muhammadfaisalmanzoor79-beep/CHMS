using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class VisitProcedure : TenantEntity
    {
        [Key]   
        public int VisitProcedureId { get; set; }

        public int VisitId { get; set; }
        public Visit Visit { get; set; } = null!;
        public Clinic Clinic { get; set; } = null!;

        public int ProcedureId { get; set; }
        public ProcedureCatalog Procedure { get; set; } = null!;

        public string? Notes { get; set; }
    }

}
