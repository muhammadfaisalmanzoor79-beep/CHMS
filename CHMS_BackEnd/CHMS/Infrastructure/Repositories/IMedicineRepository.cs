using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IMedicineRepository
    {
        Task<List<Medicine>> SearchAsync(int? clinicId, string? search, int page, int pageSize);
        Task<Medicine?> GetByIdAsync(int medicineId);
    }
}
