using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class MedicineRepository : IMedicineRepository
    {
        private readonly AppDBContext _context;

        public MedicineRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<Medicine>> SearchAsync(int? clinicId, string? search, int page, int pageSize)
        {
            var query = _context.Medicines.AsQueryable();

            // global or clinic-specific
            if (clinicId.HasValue)
            {
                query = query.Where(m => m.ClinicId == null || m.ClinicId == clinicId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();
                query = query.Where(m =>
                    m.Name.Contains(search) ||
                    (m.GenericName ?? "").Contains(search));
            }

            return await query
                .Where(m => m.IsActive)
                .OrderBy(m => m.Name)
                .ThenBy(m => m.Strength)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<Medicine?> GetByIdAsync(int medicineId)
        {
            return await _context.Medicines
                .FirstOrDefaultAsync(m => m.MedicineId == medicineId && m.IsActive);
        }
    }
}
