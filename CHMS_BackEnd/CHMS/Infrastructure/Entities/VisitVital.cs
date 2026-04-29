using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class VisitVital : TenantEntity
    {
        [Key]
        public int VisitVitalId { get; set; }

        public int VisitId { get; set; }
        public Visit Visit { get; set; } = null!;
        public Clinic Clinic { get; set; } = null!;

        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        public decimal? HeightCm { get; set; }
        public decimal? WeightKg { get; set; }
        public decimal? TemperatureC { get; set; }
        public int? PulseRate { get; set; }
        public int? RespiratoryRate { get; set; }
        public int? BloodPressureSystolic { get; set; }
        public int? BloodPressureDiastolic { get; set; }
        public int? OxygenSaturation { get; set; }

        public string? Notes { get; set; }
    }
}
