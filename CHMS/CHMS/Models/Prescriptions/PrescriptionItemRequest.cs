namespace CHMS.Models.Prescriptions
{
    public class PrescriptionItemRequest
    {
        public int? MedicineId { get; set; }   // optional; can be free-text
        public string MedicineName { get; set; } = string.Empty;
        public string? Dosage { get; set; }
        public string? Frequency { get; set; }
        public string? Duration { get; set; }
        public string? Instructions { get; set; }
    }
}
