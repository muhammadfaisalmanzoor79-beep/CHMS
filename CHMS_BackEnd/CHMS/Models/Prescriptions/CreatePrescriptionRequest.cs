namespace CHMS.Models.Prescriptions
{
    public class CreatePrescriptionRequest
    {
        public int VisitId { get; set; }
        public string? Notes { get; set; }
        public List<PrescriptionItemRequest> Items { get; set; } = new();
    }
}
