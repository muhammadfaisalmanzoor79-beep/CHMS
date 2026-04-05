using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IAppointmentRepository
    {
        Task<List<Appointment>> GetForClinicOnDateAsync(int clinicId, DateTime date, int? doctorId = null);
        Task<List<Appointment>> GetForDoctorOnDateAsync(int clinicId, int doctorUserId, DateTime date);
        Task<Appointment?> GetByIdAsync(int appointmentId, int clinicId);
        Task AddAsync(Appointment appointment);
        Task SaveChangesAsync();
    }
}
