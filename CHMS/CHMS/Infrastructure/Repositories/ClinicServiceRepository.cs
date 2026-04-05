using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class ClinicServiceRepository : IClinicServiceRepository
    {
        private readonly AppDBContext _context;

        public ClinicServiceRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<ClinicService>> GetByClinicAsync(int clinicId)
        {
            return await _context.ClinicServices
                .Where(s => s.ClinicId == clinicId && !s.IsDeleted && s.IsActive)
                .OrderBy(s => s.Name)
                .ToListAsync();
        }

        public async Task<ClinicService?> GetByIdAsync(int id, int clinicId)
        {
            return await _context.ClinicServices
                .FirstOrDefaultAsync(s => s.ServiceId == id && s.ClinicId == clinicId && !s.IsDeleted);
        }

        public async Task<bool> NameExistsAsync(int clinicId, string name)
        {
            return await _context.ClinicServices
                .AnyAsync(s => s.ClinicId == clinicId && s.Name == name && !s.IsDeleted);
        }

        public async Task AddAsync(ClinicService service)
        {
            await _context.ClinicServices.AddAsync(service);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
