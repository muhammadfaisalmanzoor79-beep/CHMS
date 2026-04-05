namespace CHMS.Models.Prescriptions
{
    public class UpdatePrescriptionRequest
    {
        public string? Notes { get; set; }
        public List<PrescriptionItemRequest> Items { get; set; } = new();
    }
}
