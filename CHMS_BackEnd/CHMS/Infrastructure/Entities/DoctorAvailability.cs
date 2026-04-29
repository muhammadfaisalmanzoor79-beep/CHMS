using CHMS.Infrastructure.Common;
using System.ComponentModel.DataAnnotations;

namespace CHMS.Infrastructure.Entities
{
    public class DoctorAvailability : TenantEntity
    {
        [Key]
        public int AvailabilityId { get; set; }

        public int DoctorId { get; set; }
        public User Doctor { get; set; } = null!;

        public Clinic Clinic { get; set; } = null!;

        public byte DayOfWeek { get; set; }          // 1..7
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public int SlotDurationMinutes { get; set; }
        public bool IsActive { get; set; }
    }

}
