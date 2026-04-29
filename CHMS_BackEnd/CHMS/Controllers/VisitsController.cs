using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Diagnosis;
using CHMS.Models.Login;
using CHMS.Models.Procedures;
using CHMS.Models.Visits;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.Doctor},{RoleNames.ClinicAdmin}")]
    public class VisitsController : ControllerBase
    {
        private readonly IVisitRepository _visitRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly ICurrentUserService _currentUser;
        private readonly IVisitCodingRepository _codingRepository;
        private readonly IDiagnosisCatalogRepository _diagnosisCatalogRepository;
        private readonly IProcedureCatalogRepository _procedureCatalogRepository;

        public VisitsController(
           IVisitRepository visitRepository,
           IAppointmentRepository appointmentRepository,
           ICurrentUserService currentUser,
           IVisitCodingRepository codingRepository,
           IDiagnosisCatalogRepository diagnosisCatalogRepository,
           IProcedureCatalogRepository procedureCatalogRepository)
        {
            _visitRepository = visitRepository;
            _appointmentRepository = appointmentRepository;
            _currentUser = currentUser;
            _codingRepository = codingRepository;
            _diagnosisCatalogRepository = diagnosisCatalogRepository;
            _procedureCatalogRepository = procedureCatalogRepository;
        }

        // GET: api/Visits/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<VisitResponse>> GetVisit(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            // If doctor, ensure owns this visit
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                visit.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var vitals = await _visitRepository.GetVitalsAsync(visit.VisitId, clinicId);

            var response = MapVisitToResponse(visit, vitals);
            return Ok(response);
        }

        // POST: api/Visits
        // Doctor creates a visit from an appointment
        [HttpPost]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<ActionResult<VisitResponse>> CreateVisit([FromBody] CreateVisitRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            // Validate appointment
            var appointment = await _appointmentRepository.GetByIdAsync(request.AppointmentId, clinicId);
            if (appointment == null)
                return BadRequest(new { message = "Appointment not found for this clinic." });

            // Ensure this doctor owns the appointment
            if (appointment.DoctorId != doctorUserId)
                return Forbid();

            // Ensure there isn't already a visit for this appointment
            var existingVisit = await _visitRepository.GetByAppointmentAsync(appointment.AppointmentId, clinicId);
            if (existingVisit != null)
            {
                // you can choose to return 409 or just return existing
                return Conflict(new { message = "Visit already exists for this appointment.", visitId = existingVisit.VisitId });
            }

            var now = DateTime.UtcNow;

            var visit = new Visit
            {
                ClinicId = clinicId,
                PatientId = appointment.PatientId,
                DoctorId = doctorUserId,
                AppointmentId = appointment.AppointmentId,
                VisitDate = now,
                ChiefComplaint = request.ChiefComplaint,
                HistoryOfPresentIllness = request.HistoryOfPresentIllness,
                PastMedicalHistory = request.PastMedicalHistory,
                MedicationsHistory = request.MedicationsHistory,
                Allergies = request.Allergies,
                PhysicalExamination = request.PhysicalExamination,
                Assessment = request.Assessment,
                Plan = request.Plan,
                IsSigned = false,
                IsDeleted = false,
                CreatedByUserId = doctorUserId,
                CreatedDate = now
            };

            await _visitRepository.AddAsync(visit);
            await _visitRepository.SaveChangesAsync();

            // reload with includes
            var saved = await _visitRepository.GetByIdWithDetailsAsync(visit.VisitId, clinicId);
            var response = MapVisitToResponse(saved!, null);

            return CreatedAtAction(nameof(GetVisit), new { id = response.VisitId }, response);
        }

        // PUT: api/Visits/5  (update notes)
        [HttpPut("{id:int}")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> UpdateVisit(int id, [FromBody] UpdateVisitRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            // ensure doctor owns this visit
            if (visit.DoctorId != doctorUserId)
                return Forbid();

            if (visit.IsSigned)
                return BadRequest(new { message = "Signed visits cannot be edited." });

            visit.ChiefComplaint = request.ChiefComplaint;
            visit.HistoryOfPresentIllness = request.HistoryOfPresentIllness;
            visit.PastMedicalHistory = request.PastMedicalHistory;
            visit.MedicationsHistory = request.MedicationsHistory;
            visit.Allergies = request.Allergies;
            visit.PhysicalExamination = request.PhysicalExamination;
            visit.Assessment = request.Assessment;
            visit.Plan = request.Plan;
            visit.UpdatedByUserId = doctorUserId;
            visit.UpdatedDate = DateTime.UtcNow;

            await _visitRepository.SaveChangesAsync();

            return NoContent();
        }

        // PUT: api/Visits/5/vitals  (upsert vitals)
        [HttpPut("{id:int}/vitals")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> UpdateVitals(int id, [FromBody] UpdateVisitVitalsRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            if (visit.DoctorId != doctorUserId)
                return Forbid();

            var vitals = await _visitRepository.GetVitalsAsync(id, clinicId);

            if (vitals == null)
            {
                vitals = new VisitVital
                {
                    VisitId = visit.VisitId,
                    ClinicId = clinicId,
                    PatientId = visit.PatientId,
                    HeightCm = request.HeightCm,
                    WeightKg = request.WeightKg,
                    TemperatureC = request.TemperatureC,
                    PulseRate = request.PulseRate,
                    RespiratoryRate = request.RespiratoryRate,
                    BloodPressureSystolic = request.BloodPressureSystolic,
                    BloodPressureDiastolic = request.BloodPressureDiastolic,
                    OxygenSaturation = request.OxygenSaturation,
                    Notes = request.Notes,
                    CreatedByUserId = doctorUserId,
                    CreatedDate = DateTime.UtcNow
                };

                await _visitRepository.AddVitalsAsync(vitals);
            }
            else
            {
                vitals.HeightCm = request.HeightCm;
                vitals.WeightKg = request.WeightKg;
                vitals.TemperatureC = request.TemperatureC;
                vitals.PulseRate = request.PulseRate;
                vitals.RespiratoryRate = request.RespiratoryRate;
                vitals.BloodPressureSystolic = request.BloodPressureSystolic;
                vitals.BloodPressureDiastolic = request.BloodPressureDiastolic;
                vitals.OxygenSaturation = request.OxygenSaturation;
                vitals.Notes = request.Notes;
                // we don't track updated-by for vitals here, but you can add if needed
            }

            await _visitRepository.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/Visits/5/sign
        [HttpPost("{id:int}/sign")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> SignVisit(int id)
        {
            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            if (visit.DoctorId != doctorUserId)
                return Forbid();

            if (visit.IsSigned)
                return BadRequest(new { message = "Visit is already signed." });

            visit.IsSigned = true;
            visit.SignedAt = DateTime.UtcNow;
            visit.SignedByUserId = doctorUserId;
            visit.UpdatedByUserId = doctorUserId;
            visit.UpdatedDate = visit.SignedAt;

            await _visitRepository.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Visits/5  (soft delete)
        [HttpDelete("{id:int}")]
        [Authorize(Roles = RoleNames.ClinicAdmin)]
        public async Task<IActionResult> DeleteVisit(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            visit.IsDeleted = true;
            visit.UpdatedByUserId = _currentUser.UserId;
            visit.UpdatedDate = DateTime.UtcNow;

            await _visitRepository.SaveChangesAsync();

            return NoContent();
        }

        private static VisitResponse MapVisitToResponse(Visit visit, VisitVital? vitals)
        {
            return new VisitResponse
            {
                VisitId = visit.VisitId,
                ClinicId = visit.ClinicId,
                PatientId = visit.PatientId,
                PatientName = $"{visit.Patient.FirstName} {visit.Patient.LastName}".Trim(),
                DoctorId = visit.DoctorId,
                DoctorName = $"{visit.Doctor.FirstName} {visit.Doctor.LastName}".Trim(),
                AppointmentId = visit.AppointmentId,
                VisitDate = visit.VisitDate,
                ChiefComplaint = visit.ChiefComplaint,
                HistoryOfPresentIllness = visit.HistoryOfPresentIllness,
                PastMedicalHistory = visit.PastMedicalHistory,
                MedicationsHistory = visit.MedicationsHistory,
                Allergies = visit.Allergies,
                PhysicalExamination = visit.PhysicalExamination,
                Assessment = visit.Assessment,
                Plan = visit.Plan,
                IsSigned = visit.IsSigned,
                SignedAt = visit.SignedAt,
                CreatedDate = visit.CreatedDate,
                HeightCm = vitals?.HeightCm,
                WeightKg = vitals?.WeightKg,
                TemperatureC = vitals?.TemperatureC,
                PulseRate = vitals?.PulseRate,
                RespiratoryRate = vitals?.RespiratoryRate,
                BloodPressureSystolic = vitals?.BloodPressureSystolic,
                BloodPressureDiastolic = vitals?.BloodPressureDiastolic,
                OxygenSaturation = vitals?.OxygenSaturation,
                VitalsNotes = vitals?.Notes
            };
        }
        // GET: api/Visits/5/diagnoses
        [HttpGet("{id:int}/diagnoses")]
        public async Task<ActionResult<IEnumerable<VisitDiagnosisResponse>>> GetVisitDiagnoses(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            // If doctor, ensure owns this visit
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                visit.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var diagnoses = await _codingRepository.GetDiagnosesAsync(id, clinicId);

            var result = diagnoses.Select(vd => new VisitDiagnosisResponse
            {
                VisitDiagnosisId = vd.VisitDiagnosisId,
                VisitId = vd.VisitId,
                DiagnosisId = vd.DiagnosisId,
                Code = vd.Diagnosis.Code,
                Name = vd.Diagnosis.Name,
                IsPrimary = vd.IsPrimary,
                Notes = vd.Notes
            });

            return Ok(result);
        }

        // PUT: api/Visits/5/diagnoses  (replace all diagnoses)
        [HttpPut("{id:int}/diagnoses")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> UpsertVisitDiagnoses(int id, [FromBody] List<VisitDiagnosisRequest> request)
        {
            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            if (visit.DoctorId != doctorUserId)
                return Forbid();

            if (visit.IsSigned)
                return BadRequest(new { message = "Signed visits cannot be modified." });

            var existing = await _codingRepository.GetDiagnosesAsync(id, clinicId);

            // Soft delete existing diagnoses
            await _codingRepository.RemoveDiagnosesAsync(existing);

            var now = DateTime.UtcNow;
            var newItems = new List<VisitDiagnosis>();

            foreach (var item in request)
            {
                var diag = await _diagnosisCatalogRepository.GetByIdAsync(item.DiagnosisId);
                if (diag == null)
                    return BadRequest(new { message = $"DiagnosisId {item.DiagnosisId} not found." });

                newItems.Add(new VisitDiagnosis
                {
                    VisitId = visit.VisitId,
                    ClinicId = clinicId,
                    DiagnosisId = item.DiagnosisId,
                    IsPrimary = item.IsPrimary,
                    Notes = item.Notes
                });
            }

            await _codingRepository.AddDiagnosesAsync(newItems);
            await _codingRepository.SaveChangesAsync();

            return NoContent();
        }

        // GET: api/Visits/5/procedures
        [HttpGet("{id:int}/procedures")]
        public async Task<ActionResult<IEnumerable<VisitProcedureResponse>>> GetVisitProcedures(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                visit.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var procedures = await _codingRepository.GetProceduresAsync(id, clinicId);

            var result = procedures.Select(vp => new VisitProcedureResponse
            {
                VisitProcedureId = vp.VisitProcedureId,
                VisitId = vp.VisitId,
                ProcedureId = vp.ProcedureId,
                Code = vp.Procedure.Code,
                Name = vp.Procedure.Name,
                Notes = vp.Notes
            });

            return Ok(result);
        }

        // PUT: api/Visits/5/procedures  (replace all procedures)
        [HttpPut("{id:int}/procedures")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> UpsertVisitProcedures(int id, [FromBody] List<VisitProcedureRequest> request)
        {
            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(id, clinicId);
            if (visit == null)
                return NotFound();

            if (visit.DoctorId != doctorUserId)
                return Forbid();

            if (visit.IsSigned)
                return BadRequest(new { message = "Signed visits cannot be modified." });

            var existing = await _codingRepository.GetProceduresAsync(id, clinicId);
            await _codingRepository.RemoveProceduresAsync(existing);

            var now = DateTime.UtcNow;
            var newItems = new List<VisitProcedure>();

            foreach (var item in request)
            {
                var proc = await _procedureCatalogRepository.GetByIdAsync(item.ProcedureId);
                if (proc == null)
                    return BadRequest(new { message = $"ProcedureId {item.ProcedureId} not found." });

                newItems.Add(new VisitProcedure
                {
                    VisitId = visit.VisitId,
                    ClinicId = clinicId,
                    ProcedureId = item.ProcedureId,
                    Notes = item.Notes,
                    // CreatedByUserId = doctorUserId,
                    // CreatedDate = now
                });
            }

            await _codingRepository.AddProceduresAsync(newItems);
            await _codingRepository.SaveChangesAsync();

            return NoContent();
        }
    }
}
