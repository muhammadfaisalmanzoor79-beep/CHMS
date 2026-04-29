namespace CHMS.Models.Procedures
{
    public class VisitProcedureResponse
    {
        public int VisitProcedureId { get; set; }
        public int VisitId { get; set; }
        public int ProcedureId { get; set; }
        public string? Code { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }
}
