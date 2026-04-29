namespace CHMS.Infrastructure.Common
{
    public abstract class AuditableEntity
    {
        public bool IsDeleted { get; set; }

        public int? CreatedByUserId { get; set; }
        public DateTime CreatedDate { get; set; }

        public int? UpdatedByUserId { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }
}
