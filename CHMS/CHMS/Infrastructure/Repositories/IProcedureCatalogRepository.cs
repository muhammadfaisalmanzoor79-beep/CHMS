using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IProcedureCatalogRepository
    {
        Task<List<ProcedureCatalog>> SearchAsync(string? search, int page, int pageSize);
        Task<ProcedureCatalog?> GetByIdAsync(int id);
    }
}
