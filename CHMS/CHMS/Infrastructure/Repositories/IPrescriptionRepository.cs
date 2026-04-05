using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IPrescriptionRepository
    {
        Task<Prescription?> GetByIdWithItemsAsync(int prescriptionId, int clinicId);
        Task<Prescription?> GetByVisitAsync(int visitId, int clinicId);
        Task AddAsync(Prescription prescription);
        Task SaveChangesAsync();
    }
}
