using CHMS.Infrastructure.Common;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class VisitDiagnosis : TenantEntity
    {
        [Key]
        public int VisitDiagnosisId { get; set; }

        public int VisitId { get; set; }
        public Visit Visit { get; set; } = null!;
        public Clinic Clinic { get; set; } = null!;

        public int DiagnosisId { get; set; }
        public DiagnosisCatalog Diagnosis { get; set; } = null!;

        public bool IsPrimary { get; set; }
        public string? Notes { get; set; }
    }
}
