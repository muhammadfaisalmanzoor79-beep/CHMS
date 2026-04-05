using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class AppointmentRepository : IAppointmentRepository
    {
        private readonly AppDBContext _context;

        public AppointmentRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<Appointment>> GetForClinicOnDateAsync(int clinicId, DateTime date, int? doctorId = null)
        {
            var start = date.Date;
            var end = start.AddDays(1);

            var query = _context.Appointments
                .Include(a => a.Patient)
                .Include(a => a.Doctor)
                .Where(a => a.ClinicId == clinicId
                            && !a.IsDeleted
                            && a.ScheduledStart >= start
                            && a.ScheduledStart < end);

            if (doctorId.HasValue)
            {
                query = query.Where(a => a.DoctorId == doctorId.Value);
            }

            return await query
                .OrderBy(a => a.ScheduledStart)
                .ToListAsync();
        }

        public async Task<List<Appointment>> GetForDoctorOnDateAsync(int clinicId, int doctorUserId, DateTime date)
        {
            var start = date.Date;
            var end = start.AddDays(1);

            return await _context.Appointments
                .Include(a => a.Patient)
                .Where(a => a.ClinicId == clinicId
                            && a.DoctorId == doctorUserId
                            && !a.IsDeleted
                            && a.ScheduledStart >= start
                            && a.ScheduledStart < end)
                .OrderBy(a => a.ScheduledStart)
                .ToListAsync();
        }

        public async Task<Appointment?> GetByIdAsync(int appointmentId, int clinicId)
        {
            return await _context.Appointments
                .Include(a => a.Patient)
                .Include(a => a.Doctor)
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId
                                          && a.ClinicId == clinicId
                                          && !a.IsDeleted);
        }

        public async Task AddAsync(Appointment appointment)
        {
            await _context.Appointments.AddAsync(appointment);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
