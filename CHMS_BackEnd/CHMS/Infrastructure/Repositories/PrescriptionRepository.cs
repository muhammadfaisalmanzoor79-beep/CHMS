using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class PrescriptionRepository : IPrescriptionRepository
    {
        private readonly AppDBContext _context;

        public PrescriptionRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<Prescription?> GetByIdWithItemsAsync(int prescriptionId, int clinicId)
        {
            return await _context.Prescriptions
                .Include(p => p.Patient)
                .Include(p => p.Doctor)
                .Include(p => p.Items)
                    .ThenInclude(i => i.Medicine)
                .FirstOrDefaultAsync(p => p.PrescriptionId == prescriptionId
                                          && p.ClinicId == clinicId
                                          && !p.IsDeleted);
        }

        public async Task<Prescription?> GetByVisitAsync(int visitId, int clinicId)
        {
            return await _context.Prescriptions
                .Include(p => p.Items)
                .FirstOrDefaultAsync(p => p.VisitId == visitId
                                          && p.ClinicId == clinicId
                                          && !p.IsDeleted);
        }

        public async Task AddAsync(Prescription prescription)
        {
            await _context.Prescriptions.AddAsync(prescription);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
