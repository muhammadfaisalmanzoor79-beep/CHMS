using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Clinics;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.SuperAdmin)]
    public class ClinicsController : ControllerBase
    {
        private readonly IClinicRepository _clinicRepository;
        private readonly ICurrentUserService _currentUser;

        public ClinicsController(
            IClinicRepository clinicRepository,
            ICurrentUserService currentUser)
        {
            _clinicRepository = clinicRepository;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClinicResponse>>> GetClinics()
        {
            var clinics = await _clinicRepository.GetAllAsync();

            var result = clinics.Select(c => new ClinicResponse
            {
                ClinicId = c.ClinicId,
                Name = c.Name,
                Code = c.Code,
                LegalName = c.LegalName,
                PhoneNumber = c.PhoneNumber,
                Email = c.Email,
                WebsiteUrl = c.WebsiteUrl,
                AddressLine1 = c.AddressLine1,
                AddressLine2 = c.AddressLine2,
                City = c.City,
                State = c.State,
                PostalCode = c.PostalCode,
                Country = c.Country,
                SubscriptionPlan = c.SubscriptionPlan,
                IsActive = c.IsActive,
                CreatedDate = c.CreatedDate
            });

            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<ClinicResponse>> GetClinic(int id)
        {
            var clinic = await _clinicRepository.GetByIdAsync(id);
            if (clinic == null)
                return NotFound();

            var response = new ClinicResponse
            {
                ClinicId = clinic.ClinicId,
                Name = clinic.Name,
                Code = clinic.Code,
                LegalName = clinic.LegalName,
                PhoneNumber = clinic.PhoneNumber,
                Email = clinic.Email,
                WebsiteUrl = clinic.WebsiteUrl,
                AddressLine1 = clinic.AddressLine1,
                AddressLine2 = clinic.AddressLine2,
                City = clinic.City,
                State = clinic.State,
                PostalCode = clinic.PostalCode,
                Country = clinic.Country,
                SubscriptionPlan = clinic.SubscriptionPlan,
                IsActive = clinic.IsActive,
                CreatedDate = clinic.CreatedDate
            };

            return Ok(response);
        }

        [HttpPost]
        public async Task<ActionResult<ClinicResponse>> CreateClinic([FromBody] CreateClinicRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (await _clinicRepository.CodeExistsAsync(request.Code))
                return BadRequest(new { message = "Clinic code already exists." });

            var now = DateTime.UtcNow;

            var clinic = new Clinic
            {
                Name = request.Name,
                Code = request.Code,
                LegalName = request.LegalName,
                PhoneNumber = request.PhoneNumber,
                Email = request.Email,
                WebsiteUrl = request.WebsiteUrl,
                AddressLine1 = request.AddressLine1,
                AddressLine2 = request.AddressLine2,
                City = request.City,
                State = request.State,
                PostalCode = request.PostalCode,
                Country = request.Country,
                SubscriptionPlan = request.SubscriptionPlan,
                IsActive = true,
                IsDeleted = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            await _clinicRepository.AddAsync(clinic);
            await _clinicRepository.SaveChangesAsync();

            var response = new ClinicResponse
            {
                ClinicId = clinic.ClinicId,
                Name = clinic.Name,
                Code = clinic.Code,
                LegalName = clinic.LegalName,
                PhoneNumber = clinic.PhoneNumber,
                Email = clinic.Email,
                WebsiteUrl = clinic.WebsiteUrl,
                AddressLine1 = clinic.AddressLine1,
                AddressLine2 = clinic.AddressLine2,
                City = clinic.City,
                State = clinic.State,
                PostalCode = clinic.PostalCode,
                Country = clinic.Country,
                SubscriptionPlan = clinic.SubscriptionPlan,
                IsActive = clinic.IsActive,
                CreatedDate = clinic.CreatedDate
            };

            return CreatedAtAction(nameof(GetClinic), new { id = clinic.ClinicId }, response);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateClinic(int id, [FromBody] UpdateClinicRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var clinic = await _clinicRepository.GetByIdAsync(id);
            if (clinic == null)
                return NotFound();

            clinic.Name = request.Name;
            clinic.LegalName = request.LegalName;
            clinic.PhoneNumber = request.PhoneNumber;
            clinic.Email = request.Email;
            clinic.WebsiteUrl = request.WebsiteUrl;
            clinic.AddressLine1 = request.AddressLine1;
            clinic.AddressLine2 = request.AddressLine2;
            clinic.City = request.City;
            clinic.State = request.State;
            clinic.PostalCode = request.PostalCode;
            clinic.Country = request.Country;
            clinic.SubscriptionPlan = request.SubscriptionPlan;
            clinic.IsActive = request.IsActive;

            clinic.UpdatedByUserId = _currentUser.UserId;
            clinic.UpdatedDate = DateTime.UtcNow;

            await _clinicRepository.SaveChangesAsync();

            return Ok(new {message = "Updated Successfully",data = request});
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteClinic(int id)
        {
            var clinic = await _clinicRepository.GetByIdAsync(id);
            if (clinic == null)
                return NotFound();

            clinic.IsDeleted = true;
            clinic.IsActive = false;
            clinic.UpdatedByUserId = _currentUser.UserId;
            clinic.UpdatedDate = DateTime.UtcNow;

            await _clinicRepository.SaveChangesAsync();

            return Ok(new { message = "Deleted Successfully" });
        }
    }
}
