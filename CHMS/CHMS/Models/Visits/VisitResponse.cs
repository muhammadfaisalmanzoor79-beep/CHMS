namespace CHMS.Models.Visits
{
    public class VisitResponse
    {
        public int VisitId { get; set; }
        public int? ClinicId { get; set; }

        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;

        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;

        public int? AppointmentId { get; set; }

        public DateTime VisitDate { get; set; }

        public string? ChiefComplaint { get; set; }
        public string? HistoryOfPresentIllness { get; set; }
        public string? PastMedicalHistory { get; set; }
        public string? MedicationsHistory { get; set; }
        public string? Allergies { get; set; }
        public string? PhysicalExamination { get; set; }
        public string? Assessment { get; set; }
        public string? Plan { get; set; }

        public bool IsSigned { get; set; }
        public DateTime? SignedAt { get; set; }

        public DateTime CreatedDate { get; set; }

        // Simple vitals projection
        public decimal? HeightCm { get; set; }
        public decimal? WeightKg { get; set; }
        public decimal? TemperatureC { get; set; }
        public int? PulseRate { get; set; }
        public int? RespiratoryRate { get; set; }
        public int? BloodPressureSystolic { get; set; }
        public int? BloodPressureDiastolic { get; set; }
        public int? OxygenSaturation { get; set; }
        public string? VitalsNotes { get; set; }
    }
}
