using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Context;
using CHMS.Models.ClinicDashboard;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.ClinicAdmin)]
    public class ReportsController : ControllerBase
    {
        private readonly AppDBContext _context;
        private readonly ICurrentUserService _currentUser;

        public ReportsController(AppDBContext context, ICurrentUserService currentUser)
        {
            _context = context;
            _currentUser = currentUser;
        }

        [HttpGet("clinic-dashboard")]
        public async Task<ActionResult<ClinicDashboardResponse>> GetClinicDashboard()
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var today = DateTime.UtcNow.Date;
            var monthStart = new DateTime(today.Year, today.Month, 1);

            var totalPatients = await _context.Patients
                .Where(p => p.ClinicId == clinicId && !p.IsDeleted)
                .CountAsync();

            var totalAppointmentsToday = await _context.Appointments
                .Where(a => a.ClinicId == clinicId
                            && !a.IsDeleted
                            && a.ScheduledStart.Date == today)
                .CountAsync();

            var completedAppointmentsToday = await _context.Appointments
                .Where(a => a.ClinicId == clinicId
                            && !a.IsDeleted
                            && a.ScheduledStart.Date == today
                            && a.Status == "Completed")
                .CountAsync();

            var revenueThisMonth = await _context.Invoices
                .Where(i => i.ClinicId == clinicId
                            && !i.IsDeleted
                            && i.InvoiceDate >= monthStart
                            && i.InvoiceDate < monthStart.AddMonths(1)
                            && i.Status != "Cancelled")
                .SumAsync(i => (decimal?)i.AmountPaid) ?? 0m;

            var newPatientsThisMonth = await _context.Patients
                .Where(p => p.ClinicId == clinicId
                            && !p.IsDeleted
                            && p.CreatedDate >= monthStart
                            && p.CreatedDate < monthStart.AddMonths(1))
                .CountAsync();

            var response = new ClinicDashboardResponse
            {
                TotalPatients = totalPatients,
                TotalAppointmentsToday = totalAppointmentsToday,
                CompletedAppointmentsToday = completedAppointmentsToday,
                RevenueThisMonth = revenueThisMonth,
                NewPatientsThisMonth = newPatientsThisMonth
            };

            return Ok(response);
        }
    }
}
