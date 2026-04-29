namespace CHMS.Models.Invoices
{
    public class CreateInvoiceRequest
    {
        public int PatientId { get; set; }
        public int? VisitId { get; set; }
        public DateTime InvoiceDate { get; set; }
        public string? Notes { get; set; }
        public List<InvoiceItemRequest> Items { get; set; } = new();
    }
}
