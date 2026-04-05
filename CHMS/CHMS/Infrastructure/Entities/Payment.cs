using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class Payment : TenantEntity
    {
        [Key]
        public int PaymentId { get; set; }
        public Clinic Clinic { get; set; } = null!;
        public int InvoiceId { get; set; }
        public Invoice Invoice { get; set; } = null!;
        public DateTime PaymentDate { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string? ReferenceNumber { get; set; }
        public string? Notes { get; set; }
    }
}
