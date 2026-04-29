using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class DiagnosisCatalogRepository : IDiagnosisCatalogRepository
    {
        private readonly AppDBContext _context;

        public DiagnosisCatalogRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<DiagnosisCatalog>> SearchAsync(string? search, int page, int pageSize)
        {
            var query = _context.DiagnosisCatalog.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();
                query = query.Where(d =>
                    d.Code.Contains(search) || d.Name.Contains(search));
            }

            return await query
                .OrderBy(d => d.Code)
                .ThenBy(d => d.Name)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<DiagnosisCatalog?> GetByIdAsync(int id)
        {
            return await _context.DiagnosisCatalog
                .FirstOrDefaultAsync(d => d.DiagnosisId == id);
        }
    }
}
