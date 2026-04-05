using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Document : TenantEntity
    {
        [Key]
        public int DocumentId { get; set; }
        public Clinic Clinic { get; set; } = null!;

        public int? PatientId { get; set; }
        public Patient? Patient { get; set; }

        public int? VisitId { get; set; }
        public Visit? Visit { get; set; }

        public int? InvoiceId { get; set; }
        public Invoice? Invoice { get; set; }

        public string FileName { get; set; } = string.Empty;
        public string OriginalFileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long FileSizeBytes { get; set; }
        public string StoragePath { get; set; } = string.Empty;
        public string DocumentType { get; set; } = string.Empty;

        public int UploadedByUserId { get; set; }
        public User UploadedByUser { get; set; } = null!;
        public DateTime UploadedDate { get; set; }
    }
}
