using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class AuditLog : TenantEntity
    {
        [Key]
        public long AuditLogId { get; set; }
        public new int? ClinicId { get; set; }
        public Clinic? Clinic { get; set; }
        public string TableName { get; set; } = string.Empty;
        public string PrimaryKeyValue { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string? OldValues { get; set; }
        public string? NewValues { get; set; }
        public int? PerformedByUserId { get; set; }
        public User? PerformedByUser { get; set; }
        public DateTime PerformedDate { get; set; }
        public string? IpAddress { get; set; }
        public string? UserAgent { get; set; }
    }
}
