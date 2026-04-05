using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IClinicRepository
    {
        Task<List<Clinic>> GetAllAsync();
        Task<Clinic?> GetByIdAsync(int clinicId);
        Task<bool> CodeExistsAsync(string code);
        Task AddAsync(Clinic clinic);
        Task SaveChangesAsync();
    }
}
