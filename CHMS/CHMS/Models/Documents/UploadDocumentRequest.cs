namespace CHMS.Models.Documents
{
    public class UploadDocumentRequest
    {
        public IFormFile File { get; set; } = null!;

        public int? PatientId { get; set; }
        public int? VisitId { get; set; }
        public int? InvoiceId { get; set; }

        public string DocumentType { get; set; } = "Other";
    }
}
