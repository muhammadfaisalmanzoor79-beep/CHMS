using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class PatientRepository : IPatientRepository
    {
        private readonly AppDBContext _context;

        public PatientRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<Patient>> GetByClinicAsync(int clinicId)
        {
            return await _context.Patients
                .Where(p => p.ClinicId == clinicId && !p.IsDeleted)
                .OrderBy(p => p.FirstName).ThenBy(p => p.LastName)
                .ToListAsync();
        }

        public async Task<Patient?> GetByIdAsync(int patientId, int clinicId)
        {
            return await _context.Patients
                .FirstOrDefaultAsync(p => p.PatientId == patientId
                                          && p.ClinicId == clinicId
                                          && !p.IsDeleted);
        }

        public async Task<bool> MrnExistsAsync(int clinicId, string mrn)
        {
            return await _context.Patients
                .AnyAsync(p => p.ClinicId == clinicId
                               && p.MRN == mrn
                               && !p.IsDeleted);
        }

        public async Task AddAsync(Patient patient)
        {
            await _context.Patients.AddAsync(patient);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
