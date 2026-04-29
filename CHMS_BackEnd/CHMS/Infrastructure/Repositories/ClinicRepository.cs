using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class ClinicRepository : IClinicRepository
    {
        private readonly AppDBContext _context;

        public ClinicRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<Clinic>> GetAllAsync()
        {
            // For now return all, including IsDeleted = false only
            return await _context.Clinics
                .Where(c => !c.IsDeleted)
                .OrderBy(c => c.Name)
                .ToListAsync();
        }

        public async Task<Clinic?> GetByIdAsync(int clinicId)
        {
            return await _context.Clinics
                .FirstOrDefaultAsync(c => c.ClinicId == clinicId && !c.IsDeleted);
        }

        public async Task<bool> CodeExistsAsync(string code)
        {
            return await _context.Clinics.AnyAsync(c => c.Code == code && !c.IsDeleted);
        }

        public async Task AddAsync(Clinic clinic)
        {
            await _context.Clinics.AddAsync(clinic);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
