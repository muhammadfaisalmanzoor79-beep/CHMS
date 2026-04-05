namespace CHMS.Models.Diagnosis
{
    public class VisitDiagnosisResponse
    {
        public int VisitDiagnosisId { get; set; }
        public int VisitId { get; set; }
        public int DiagnosisId { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public bool IsPrimary { get; set; }
        public string? Notes { get; set; }
    }
}
