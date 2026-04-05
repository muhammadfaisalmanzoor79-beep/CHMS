namespace CHMS.Infrastructure.Common
{
    public abstract class TenantEntity : AuditableEntity
    {
        public int? ClinicId { get; set; }
    }
}
