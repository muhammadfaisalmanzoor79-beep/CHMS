using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class ProcedureCatalogRepository : IProcedureCatalogRepository
    {
        private readonly AppDBContext _context;

        public ProcedureCatalogRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<ProcedureCatalog>> SearchAsync(string? search, int page, int pageSize)
        {
            var query = _context.ProcedureCatalog.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();
                query = query.Where(p =>
                    (p.Code ?? "").Contains(search) || p.Name.Contains(search));
            }

            return await query
                .OrderBy(p => p.Code)
                .ThenBy(p => p.Name)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<ProcedureCatalog?> GetByIdAsync(int id)
        {
            return await _context.ProcedureCatalog
                .FirstOrDefaultAsync(p => p.ProcedureId == id);
        }
    }
}
