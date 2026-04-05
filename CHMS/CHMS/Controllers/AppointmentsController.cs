using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Appointments;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist},{RoleNames.Doctor}")]
    public class AppointmentsController : ControllerBase
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly ICurrentUserService _currentUser;

        public AppointmentsController(
            IAppointmentRepository appointmentRepository,
            ICurrentUserService currentUser)
        {
            _appointmentRepository = appointmentRepository;
            _currentUser = currentUser;
        }

        // GET: api/Appointments?date=2025-01-01&doctorId=5
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AppointmentResponse>>> GetAppointments(
            [FromQuery] DateTime date,
            [FromQuery] int? doctorId)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            List<Appointment> appointments;

            // If current user is a Doctor -> only their own appointments
            if (_currentUser.IsInRole(RoleNames.Doctor))
            {
                var doctorUserId = _currentUser.UserId!.Value;
                appointments = await _appointmentRepository.GetForDoctorOnDateAsync(clinicId, doctorUserId, date);
            }
            else
            {
                // ClinicAdmin or Receptionist: can view for whole clinic, optionally filter by doctor
                appointments = await _appointmentRepository.GetForClinicOnDateAsync(clinicId, date, doctorId);
            }

            var result = appointments.Select(a => new AppointmentResponse
            {
                AppointmentId = a.AppointmentId,
                ClinicId = a.ClinicId,
                PatientId = a.PatientId,
                PatientName = $"{a.Patient.FirstName} {a.Patient.LastName}".Trim(),
                DoctorId = a.DoctorId,
                DoctorName = $"{a.Doctor.FirstName} {a.Doctor.LastName}".Trim(),
                DepartmentId = a.DepartmentId,
                ServiceId = a.ServiceId,
                ScheduledStart = a.ScheduledStart,
                ScheduledEnd = a.ScheduledEnd,
                Status = a.Status,
                CheckInTime = a.CheckInTime,
                CheckOutTime = a.CheckOutTime,
                CancellationReason = a.CancellationReason,
                Notes = a.Notes,
                CreatedDate = a.CreatedDate
            });

            return Ok(result);
        }

        // GET: api/Appointments/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<AppointmentResponse>> GetAppointment(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var a = await _appointmentRepository.GetByIdAsync(id, clinicId);
            if (a == null)
                return NotFound();

            // If doctor, ensure owns this appointment
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                a.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var response = new AppointmentResponse
            {
                AppointmentId = a.AppointmentId,
                ClinicId = a.ClinicId,
                PatientId = a.PatientId,
                PatientName = $"{a.Patient.FirstName} {a.Patient.LastName}".Trim(),
                DoctorId = a.DoctorId,
                DoctorName = $"{a.Doctor.FirstName} {a.Doctor.LastName}".Trim(),
                DepartmentId = a.DepartmentId,
                ServiceId = a.ServiceId,
                ScheduledStart = a.ScheduledStart,
                ScheduledEnd = a.ScheduledEnd,
                Status = a.Status,
                CheckInTime = a.CheckInTime,
                CheckOutTime = a.CheckOutTime,
                CancellationReason = a.CancellationReason,
                Notes = a.Notes,
                CreatedDate = a.CreatedDate
            };

            return Ok(response);
        }

        // POST: api/Appointments
        [HttpPost]
        [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist}")]
        public async Task<ActionResult<AppointmentResponse>> CreateAppointment([FromBody] CreateAppointmentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var now = DateTime.UtcNow;

            var appointment = new Appointment
            {
                ClinicId = clinicId,
                PatientId = request.PatientId,
                DoctorId = request.DoctorId,
                DepartmentId = request.DepartmentId,
                ServiceId = request.ServiceId,
                ScheduledStart = request.ScheduledStart,
                ScheduledEnd = request.ScheduledEnd,
                Status = AppointmentStatuses.Scheduled,
                Notes = request.Notes,
                IsDeleted = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            await _appointmentRepository.AddAsync(appointment);
            await _appointmentRepository.SaveChangesAsync();

            // reload with includes
            var saved = await _appointmentRepository.GetByIdAsync(appointment.AppointmentId, clinicId);

            var response = new AppointmentResponse
            {
                AppointmentId = saved!.AppointmentId,
                ClinicId = saved.ClinicId,
                PatientId = saved.PatientId,
                PatientName = $"{saved.Patient.FirstName} {saved.Patient.LastName}".Trim(),
                DoctorId = saved.DoctorId,
                DoctorName = $"{saved.Doctor.FirstName} {saved.Doctor.LastName}".Trim(),
                DepartmentId = saved.DepartmentId,
                ServiceId = saved.ServiceId,
                ScheduledStart = saved.ScheduledStart,
                ScheduledEnd = saved.ScheduledEnd,
                Status = saved.Status,
                CheckInTime = saved.CheckInTime,
                CheckOutTime = saved.CheckOutTime,
                CancellationReason = saved.CancellationReason,
                Notes = saved.Notes,
                CreatedDate = saved.CreatedDate
            };

            return CreatedAtAction(nameof(GetAppointment), new { id = response.AppointmentId }, response);
        }

        // PUT: api/Appointments/5  (update core details)
        [HttpPut("{id:int}")]
        [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist}")]
        public async Task<IActionResult> UpdateAppointment(int id, [FromBody] UpdateAppointmentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var appointment = await _appointmentRepository.GetByIdAsync(id, clinicId);
            if (appointment == null)
                return NotFound();

            appointment.DoctorId = request.DoctorId;
            appointment.DepartmentId = request.DepartmentId;
            appointment.ServiceId = request.ServiceId;
            appointment.ScheduledStart = request.ScheduledStart;
            appointment.ScheduledEnd = request.ScheduledEnd;
            appointment.Notes = request.Notes;
            appointment.UpdatedByUserId = _currentUser.UserId;
            appointment.UpdatedDate = DateTime.UtcNow;

            await _appointmentRepository.SaveChangesAsync();

            return Ok("Updated Successfully!");
        }

        // PATCH: api/Appointments/5/status  (change status, check-in, cancel, etc.)
        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateAppointmentStatusRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var appointment = await _appointmentRepository.GetByIdAsync(id, clinicId);
            if (appointment == null)
                return NotFound();

            // If doctor, ensure owns this appointment
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                appointment.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var status = request.Status;

            // Basic validation (you can make this stricter later)
            var validStatuses = new[]
            {
                AppointmentStatuses.Scheduled,
                AppointmentStatuses.CheckedIn,
                AppointmentStatuses.InProgress,
                AppointmentStatuses.Completed,
                AppointmentStatuses.Cancelled,
                AppointmentStatuses.NoShow
            };

            if (!validStatuses.Contains(status))
                return BadRequest(new { message = "Invalid appointment status." });

            appointment.Status = status;

            if (status == AppointmentStatuses.CheckedIn)
            {
                appointment.CheckInTime = DateTime.UtcNow;
            }
            else if (status == AppointmentStatuses.Completed || status == AppointmentStatuses.NoShow || status == AppointmentStatuses.Cancelled)
            {
                appointment.CheckOutTime = DateTime.UtcNow;
            }

            if (status == AppointmentStatuses.Cancelled)
            {
                appointment.CancellationReason = request.CancellationReason;
            }

            appointment.UpdatedByUserId = _currentUser.UserId;
            appointment.UpdatedDate = DateTime.UtcNow;

            await _appointmentRepository.SaveChangesAsync();

            return Ok("Updated Successfully!");
        }

        // DELETE: api/Appointments/5  (soft delete)
        [HttpDelete("{id:int}")]
        [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist}")]
        public async Task<IActionResult> DeleteAppointment(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var appointment = await _appointmentRepository.GetByIdAsync(id, clinicId);
            if (appointment == null)
                return NotFound();

            appointment.IsDeleted = true;
            appointment.UpdatedByUserId = _currentUser.UserId;
            appointment.UpdatedDate = DateTime.UtcNow;

            await _appointmentRepository.SaveChangesAsync();

            return Ok("Deleted Successfully!");
        }
    }
}
