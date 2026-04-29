using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IVisitRepository
    {
        Task<Visit?> GetByIdWithDetailsAsync(int visitId, int clinicId);
        Task<Visit?> GetByAppointmentAsync(int appointmentId, int clinicId);
        Task AddAsync(Visit visit);
        Task<VisitVital?> GetVitalsAsync(int visitId, int clinicId);
        Task AddVitalsAsync(VisitVital vitals);
        Task SaveChangesAsync();
    }
}
