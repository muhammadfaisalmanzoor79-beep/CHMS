using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IDiagnosisCatalogRepository
    {
        Task<List<DiagnosisCatalog>> SearchAsync(string? search, int page, int pageSize);
        Task<DiagnosisCatalog?> GetByIdAsync(int id);
    }
}
