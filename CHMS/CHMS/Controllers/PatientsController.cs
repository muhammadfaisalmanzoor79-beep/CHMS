using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Login;
using CHMS.Models.Patients;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist},{RoleNames.Doctor}")]
    public class PatientsController : ControllerBase
    {
        private readonly IPatientRepository _patientRepository;
        private readonly ICurrentUserService _currentUser;

        public PatientsController(
            IPatientRepository patientRepository,
            ICurrentUserService currentUser)
        {
            _patientRepository = patientRepository;
            _currentUser = currentUser;
        }

        // GET: api/Patients
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PatientResponse>>> GetPatients()
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var patients = await _patientRepository.GetByClinicAsync(clinicId);

            var result = patients.Select(p => new PatientResponse
            {
                PatientId = p.PatientId,
                ClinicId = p.ClinicId,
                MRN = p.MRN,
                FirstName = p.FirstName,
                LastName = p.LastName,
                Gender = p.Gender,
                DateOfBirth = p.DateOfBirth,
                PhoneNumber = p.PhoneNumber,
                Email = p.Email,
                AddressLine1 = p.AddressLine1,
                AddressLine2 = p.AddressLine2,
                City = p.City,
                State = p.State,
                PostalCode = p.PostalCode,
                Country = p.Country,
                MaritalStatus = p.MaritalStatus,
                Occupation = p.Occupation,
                EmergencyContactName = p.EmergencyContactName,
                EmergencyContactPhone = p.EmergencyContactPhone,
                EmergencyContactRelation = p.EmergencyContactRelation,
                InsuranceProvider = p.InsuranceProvider,
                InsurancePolicyNumber = p.InsurancePolicyNumber,
                InsuranceExpiryDate = p.InsuranceExpiryDate,
                Notes = p.Notes,
                CreatedDate = p.CreatedDate
            });

            return Ok(result);
        }

        // GET: api/Patients/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<PatientResponse>> GetPatient(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var p = await _patientRepository.GetByIdAsync(id, clinicId);
            if (p == null)
                return NotFound();

            var response = new PatientResponse
            {
                PatientId = p.PatientId,
                ClinicId = p.ClinicId,
                MRN = p.MRN,
                FirstName = p.FirstName,
                LastName = p.LastName,
                Gender = p.Gender,
                DateOfBirth = p.DateOfBirth,
                PhoneNumber = p.PhoneNumber,
                Email = p.Email,
                AddressLine1 = p.AddressLine1,
                AddressLine2 = p.AddressLine2,
                City = p.City,
                State = p.State,
                PostalCode = p.PostalCode,
                Country = p.Country,
                MaritalStatus = p.MaritalStatus,
                Occupation = p.Occupation,
                EmergencyContactName = p.EmergencyContactName,
                EmergencyContactPhone = p.EmergencyContactPhone,
                EmergencyContactRelation = p.EmergencyContactRelation,
                InsuranceProvider = p.InsuranceProvider,
                InsurancePolicyNumber = p.InsurancePolicyNumber,
                InsuranceExpiryDate = p.InsuranceExpiryDate,
                Notes = p.Notes,
                CreatedDate = p.CreatedDate
            };

            return Ok(response);
        }

        // POST: api/Patients
        // Only ClinicAdmin and Receptionist can create
        [HttpPost]
        [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist}")]
        public async Task<ActionResult<PatientResponse>> CreatePatient([FromBody] CreatePatientRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            if (string.IsNullOrWhiteSpace(request.MRN))
                return BadRequest(new { message = "MRN is required." });

            // Enforce MRN uniqueness per clinic
            if (await _patientRepository.MrnExistsAsync(clinicId, request.MRN))
                return BadRequest(new { message = "MRN already exists for this clinic." });

            var now = DateTime.UtcNow;

            var patient = new Patient
            {
                ClinicId = clinicId,
                MRN = request.MRN,
                FirstName = request.FirstName,
                LastName = request.LastName,
                Gender = request.Gender,
                DateOfBirth = request.DateOfBirth,
                PhoneNumber = request.PhoneNumber,
                Email = request.Email,
                AddressLine1 = request.AddressLine1,
                AddressLine2 = request.AddressLine2,
                City = request.City,
                State = request.State,
                PostalCode = request.PostalCode,
                Country = request.Country,
                MaritalStatus = request.MaritalStatus,
                Occupation = request.Occupation,
                EmergencyContactName = request.EmergencyContactName,
                EmergencyContactPhone = request.EmergencyContactPhone,
                EmergencyContactRelation = request.EmergencyContactRelation,
                InsuranceProvider = request.InsuranceProvider,
                InsurancePolicyNumber = request.InsurancePolicyNumber,
                InsuranceExpiryDate = request.InsuranceExpiryDate,
                Notes = request.Notes,
                IsDeleted = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            await _patientRepository.AddAsync(patient);
            await _patientRepository.SaveChangesAsync();

            var response = new PatientResponse
            {
                PatientId = patient.PatientId,
                ClinicId = patient.ClinicId,
                MRN = patient.MRN,
                FirstName = patient.FirstName,
                LastName = patient.LastName,
                Gender = patient.Gender,
                DateOfBirth = patient.DateOfBirth,
                PhoneNumber = patient.PhoneNumber,
                Email = patient.Email,
                AddressLine1 = patient.AddressLine1,
                AddressLine2 = patient.AddressLine2,
                City = patient.City,
                State = patient.State,
                PostalCode = patient.PostalCode,
                Country = patient.Country,
                MaritalStatus = patient.MaritalStatus,
                Occupation = patient.Occupation,
                EmergencyContactName = patient.EmergencyContactName,
                EmergencyContactPhone = patient.EmergencyContactPhone,
                EmergencyContactRelation = patient.EmergencyContactRelation,
                InsuranceProvider = patient.InsuranceProvider,
                InsurancePolicyNumber = patient.InsurancePolicyNumber,
                InsuranceExpiryDate = patient.InsuranceExpiryDate,
                Notes = patient.Notes,
                CreatedDate = patient.CreatedDate
            };

            return CreatedAtAction(nameof(GetPatient), new { id = patient.PatientId }, response);
        }

        // PUT: api/Patients/5
        [HttpPut("{id:int}")]
        [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Receptionist}")]
        public async Task<IActionResult> UpdatePatient(int id, [FromBody] UpdatePatientRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var patient = await _patientRepository.GetByIdAsync(id, clinicId);
            if (patient == null)
                return NotFound();

            patient.FirstName = request.FirstName;
            patient.LastName = request.LastName;
            patient.Gender = request.Gender;
            patient.DateOfBirth = request.DateOfBirth;
            patient.PhoneNumber = request.PhoneNumber;
            patient.Email = request.Email;
            patient.AddressLine1 = request.AddressLine1;
            patient.AddressLine2 = request.AddressLine2;
            patient.City = request.City;
            patient.State = request.State;
            patient.PostalCode = request.PostalCode;
            patient.Country = request.Country;
            patient.MaritalStatus = request.MaritalStatus;
            patient.Occupation = request.Occupation;
            patient.EmergencyContactName = request.EmergencyContactName;
            patient.EmergencyContactPhone = request.EmergencyContactPhone;
            patient.EmergencyContactRelation = request.EmergencyContactRelation;
            patient.InsuranceProvider = request.InsuranceProvider;
            patient.InsurancePolicyNumber = request.InsurancePolicyNumber;
            patient.InsuranceExpiryDate = request.InsuranceExpiryDate;
            patient.Notes = request.Notes;
            patient.UpdatedByUserId = _currentUser.UserId;
            patient.UpdatedDate = DateTime.UtcNow;

            await _patientRepository.SaveChangesAsync();

            return Ok("Updated Successfully!");
        }

        // DELETE: api/Patients/5  (soft delete)
        [HttpDelete("{id:int}")]
        [Authorize(Roles = RoleNames.ClinicAdmin)]
        public async Task<IActionResult> DeletePatient(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var patient = await _patientRepository.GetByIdAsync(id, clinicId);
            if (patient == null)
                return NotFound();

            patient.IsDeleted = true;
            patient.UpdatedByUserId = _currentUser.UserId;
            patient.UpdatedDate = DateTime.UtcNow;

            await _patientRepository.SaveChangesAsync();

            return Ok("Deleted Successfully!");
        }
    }
}
