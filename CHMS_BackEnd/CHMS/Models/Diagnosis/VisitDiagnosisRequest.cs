namespace CHMS.Models.Diagnosis
{
    public class VisitDiagnosisRequest
    {
        public int DiagnosisId { get; set; }
        public bool IsPrimary { get; set; }
        public string? Notes { get; set; }
    }
}
