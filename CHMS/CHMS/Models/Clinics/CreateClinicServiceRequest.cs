namespace CHMS.Models.Clinics
{
    public class CreateClinicServiceRequest
    {
        public int? DepartmentId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal DefaultPrice { get; set; }
        public decimal TaxPercentage { get; set; }
    }
}
