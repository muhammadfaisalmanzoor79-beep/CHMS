namespace CHMS.Models.Procedures
{
    public class ProcedureItemResponse
    {
        public int ProcedureId { get; set; }
        public string? Code { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }
}
