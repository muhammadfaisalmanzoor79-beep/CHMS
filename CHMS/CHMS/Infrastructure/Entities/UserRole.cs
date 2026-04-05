using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class UserRole : AuditableEntity
    {
        [Key]
        public int UserRoleId { get; set; }

        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public int RoleId { get; set; }
        public Role Role { get; set; } = null!;
    }
}
