using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class VisitRepository : IVisitRepository
    {
        private readonly AppDBContext _context;

        public VisitRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<Visit?> GetByIdWithDetailsAsync(int visitId, int clinicId)
        {
            return await _context.Visits
                .Include(v => v.Patient)
                .Include(v => v.Doctor)
                .Include(v => v.Appointment)
                .FirstOrDefaultAsync(v => v.VisitId == visitId
                                          && v.ClinicId == clinicId
                                          && !v.IsDeleted);
        }

        public async Task<Visit?> GetByAppointmentAsync(int appointmentId, int clinicId)
        {
            return await _context.Visits
                .FirstOrDefaultAsync(v => v.AppointmentId == appointmentId
                                          && v.ClinicId == clinicId
                                          && !v.IsDeleted);
        }

        public async Task AddAsync(Visit visit)
        {
            await _context.Visits.AddAsync(visit);
        }

        public async Task<VisitVital?> GetVitalsAsync(int visitId, int clinicId)
        {
            return await _context.VisitVitals
                .FirstOrDefaultAsync(vv => vv.VisitId == visitId
                                           && vv.ClinicId == clinicId);
        }

        public async Task AddVitalsAsync(VisitVital vitals)
        {
            await _context.VisitVitals.AddAsync(vitals);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
