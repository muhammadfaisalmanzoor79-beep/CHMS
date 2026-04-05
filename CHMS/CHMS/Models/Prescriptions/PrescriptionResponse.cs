namespace CHMS.Models.Prescriptions
{
    public class PrescriptionResponse
    {
        public int PrescriptionId { get; set; }
        public int? ClinicId { get; set; }
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public int? VisitId { get; set; }
        public DateTime IssueDate { get; set; }
        public string? Notes { get; set; }
        public List<PrescriptionItemResponse> Items { get; set; } = new();
    }
}
