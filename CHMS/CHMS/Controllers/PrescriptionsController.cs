using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Login;
using CHMS.Models.Prescriptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.Doctor},{RoleNames.ClinicAdmin}")]
    public class PrescriptionsController : ControllerBase
    {
        private readonly IPrescriptionRepository _prescriptionRepository;
        private readonly IVisitRepository _visitRepository;
        private readonly IMedicineRepository _medicineRepository;
        private readonly ICurrentUserService _currentUser;

        public PrescriptionsController(
            IPrescriptionRepository prescriptionRepository,
            IVisitRepository visitRepository,
            IMedicineRepository medicineRepository,
            ICurrentUserService currentUser)
        {
            _prescriptionRepository = prescriptionRepository;
            _visitRepository = visitRepository;
            _medicineRepository = medicineRepository;
            _currentUser = currentUser;
        }

        // GET: api/Prescriptions/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<PrescriptionResponse>> GetPrescription(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var prescription = await _prescriptionRepository.GetByIdWithItemsAsync(id, clinicId);
            if (prescription == null)
                return NotFound();

            // If doctor, ensure owns this prescription
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                prescription.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var response = MapToResponse(prescription);
            return Ok(response);
        }

        // GET: api/Prescriptions/by-visit/10
        [HttpGet("by-visit/{visitId:int}")]
        public async Task<ActionResult<PrescriptionResponse>> GetByVisit(int visitId)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var prescription = await _prescriptionRepository.GetByVisitAsync(visitId, clinicId);
            if (prescription == null)
                return NotFound();

            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                prescription.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            var response = MapToResponse(prescription);
            return Ok(response);
        }

        // POST: api/Prescriptions
        [HttpPost]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<ActionResult<PrescriptionResponse>> CreatePrescription([FromBody] CreatePrescriptionRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var visit = await _visitRepository.GetByIdWithDetailsAsync(request.VisitId, clinicId);
            if (visit == null)
                return BadRequest(new { message = "Visit not found for this clinic." });

            if (visit.DoctorId != doctorUserId)
                return Forbid();

            var existing = await _prescriptionRepository.GetByVisitAsync(visit.VisitId, clinicId);
            if (existing != null)
            {
                return Conflict(new { message = "Prescription already exists for this visit.", prescriptionId = existing.PrescriptionId });
            }

            var now = DateTime.UtcNow;

            var prescription = new Prescription
            {
                ClinicId = clinicId,
                PatientId = visit.PatientId,
                DoctorId = doctorUserId,
                VisitId = visit.VisitId,
                IssueDate = now,
                Notes = request.Notes,
                IsDeleted = false,
                CreatedByUserId = doctorUserId,
                CreatedDate = now
            };

            // build items
            foreach (var item in request.Items)
            {
                var medName = item.MedicineName;
                if (item.MedicineId.HasValue)
                {
                    var med = await _medicineRepository.GetByIdAsync(item.MedicineId.Value);
                    if (med == null)
                        return BadRequest(new { message = $"MedicineId {item.MedicineId.Value} not found." });

                    medName = med.Name; // snapshot
                }

                prescription.Items.Add(new PrescriptionItem
                {
                    MedicineId = item.MedicineId,
                    MedicineName = medName,
                    Dosage = item.Dosage,
                    Frequency = item.Frequency,
                    Duration = item.Duration,
                    Instructions = item.Instructions,
                    CreatedByUserId = doctorUserId,
                    CreatedDate = now
                });
            }

            await _prescriptionRepository.AddAsync(prescription);
            await _prescriptionRepository.SaveChangesAsync();

            var saved = await _prescriptionRepository.GetByIdWithItemsAsync(prescription.PrescriptionId, clinicId);
            var response = MapToResponse(saved!);

            return CreatedAtAction(nameof(GetPrescription), new { id = response.PrescriptionId }, response);
        }

        // PUT: api/Prescriptions/5  (replace items + notes)
        [HttpPut("{id:int}")]
        [Authorize(Roles = RoleNames.Doctor)]
        public async Task<IActionResult> UpdatePrescription(int id, [FromBody] UpdatePrescriptionRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var doctorUserId = _currentUser.UserId.Value;

            var prescription = await _prescriptionRepository.GetByIdWithItemsAsync(id, clinicId);
            if (prescription == null)
                return NotFound();

            if (prescription.DoctorId != doctorUserId)
                return Forbid();

            prescription.Notes = request.Notes;
            prescription.UpdatedByUserId = doctorUserId;
            prescription.UpdatedDate = DateTime.UtcNow;

            // For simplicity: clear and rebuild items
            prescription.Items.Clear();

            var now = DateTime.UtcNow;
            foreach (var item in request.Items)
            {
                var medName = item.MedicineName;
                if (item.MedicineId.HasValue)
                {
                    var med = await _medicineRepository.GetByIdAsync(item.MedicineId.Value);
                    if (med == null)
                        return BadRequest(new { message = $"MedicineId {item.MedicineId.Value} not found." });

                    medName = med.Name;
                }

                prescription.Items.Add(new PrescriptionItem
                {
                    MedicineId = item.MedicineId,
                    MedicineName = medName,
                    Dosage = item.Dosage,
                    Frequency = item.Frequency,
                    Duration = item.Duration,
                    Instructions = item.Instructions,
                    CreatedByUserId = doctorUserId,
                    CreatedDate = now
                });
            }

            await _prescriptionRepository.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Prescriptions/5  (soft delete)
        [HttpDelete("{id:int}")]
        [Authorize(Roles = $"{RoleNames.Doctor},{RoleNames.ClinicAdmin}")]
        public async Task<IActionResult> DeletePrescription(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var prescription = await _prescriptionRepository.GetByIdWithItemsAsync(id, clinicId);
            if (prescription == null)
                return NotFound();

            // If doctor, ensure owns
            if (_currentUser.IsInRole(RoleNames.Doctor) &&
                _currentUser.UserId != null &&
                prescription.DoctorId != _currentUser.UserId.Value)
            {
                return Forbid();
            }

            prescription.IsDeleted = true;
            prescription.UpdatedByUserId = _currentUser.UserId;
            prescription.UpdatedDate = DateTime.UtcNow;

            await _prescriptionRepository.SaveChangesAsync();

            return NoContent();
        }

        private static PrescriptionResponse MapToResponse(Prescription p)
        {
            return new PrescriptionResponse
            {
                PrescriptionId = p.PrescriptionId,
                ClinicId = p.ClinicId,
                PatientId = p.PatientId,
                PatientName = $"{p.Patient.FirstName} {p.Patient.LastName}".Trim(),
                DoctorId = p.DoctorId,
                DoctorName = $"{p.Doctor.FirstName} {p.Doctor.LastName}".Trim(),
                VisitId = p.VisitId,
                IssueDate = p.IssueDate,
                Notes = p.Notes,
                Items = p.Items.Select(i => new PrescriptionItemResponse
                {
                    PrescriptionItemId = i.PrescriptionItemId,
                    MedicineId = i.MedicineId,
                    MedicineName = i.MedicineName,
                    Dosage = i.Dosage,
                    Frequency = i.Frequency,
                    Duration = i.Duration,
                    Instructions = i.Instructions
                }).ToList()
            };
        }
    }
}
