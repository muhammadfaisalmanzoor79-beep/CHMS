namespace CHMS.Models.Visits
{
    public class UpdateVisitRequest
    {
        public string? ChiefComplaint { get; set; }
        public string? HistoryOfPresentIllness { get; set; }
        public string? PastMedicalHistory { get; set; }
        public string? MedicationsHistory { get; set; }
        public string? Allergies { get; set; }
        public string? PhysicalExamination { get; set; }
        public string? Assessment { get; set; }
        public string? Plan { get; set; }
    }
}
