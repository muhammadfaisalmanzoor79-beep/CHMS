namespace CHMS.Models.Visits
{
    public class UpdateVisitVitalsRequest
    {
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
