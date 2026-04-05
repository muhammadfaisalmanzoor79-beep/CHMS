using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IClinicServiceRepository
    {
        Task<List<ClinicService>> GetByClinicAsync(int clinicId);
        Task<ClinicService?> GetByIdAsync(int id, int clinicId);
        Task<bool> NameExistsAsync(int clinicId, string name);
        Task AddAsync(ClinicService service);
        Task SaveChangesAsync();
    }
}
