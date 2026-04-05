namespace CHMS.Models.Documents
{
    public class DocumentResponse
    {
        public int DocumentId { get; set; }
        public int? ClinicId { get; set; }
        public int? PatientId { get; set; }
        public int? VisitId { get; set; }
        public int? InvoiceId { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string OriginalFileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long FileSizeBytes { get; set; }
        public string DocumentType { get; set; } = string.Empty;
        public DateTime UploadedDate { get; set; }
    }
}
