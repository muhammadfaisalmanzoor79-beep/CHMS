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
    [Authorize(Roles = RoleNames.ClinicAdmin)]
    public class ClinicServicesController : ControllerBase
    {
        private readonly IClinicServiceRepository _serviceRepository;
        private readonly ICurrentUserService _currentUser;

        public ClinicServicesController(
            IClinicServiceRepository serviceRepository,
            ICurrentUserService currentUser)
        {
            _serviceRepository = serviceRepository;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClinicServiceResponse>>> GetServices()
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var services = await _serviceRepository.GetByClinicAsync(_currentUser.ClinicId.Value);

            var result = services.Select(s => new ClinicServiceResponse
            {
                ServiceId = s.ServiceId,
                ClinicId = s.ClinicId,
                DepartmentId = s.DepartmentId,
                Name = s.Name,
                Description = s.Description,
                DefaultPrice = s.DefaultPrice,
                TaxPercentage = s.TaxPercentage,
                IsActive = s.IsActive
            });

            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<ClinicServiceResponse>> GetService(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var svc = await _serviceRepository.GetByIdAsync(id, _currentUser.ClinicId.Value);
            if (svc == null)
                return NotFound();

            var response = new ClinicServiceResponse
            {
                ServiceId = svc.ServiceId,
                ClinicId = svc.ClinicId,
                DepartmentId = svc.DepartmentId,
                Name = svc.Name,
                Description = svc.Description,
                DefaultPrice = svc.DefaultPrice,
                TaxPercentage = svc.TaxPercentage,
                IsActive = svc.IsActive
            };

            return Ok(response);
        }

        [HttpPost]
        public async Task<ActionResult<ClinicServiceResponse>> CreateService([FromBody] CreateClinicServiceRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            if (await _serviceRepository.NameExistsAsync(clinicId, request.Name))
                return BadRequest(new { message = "Service name already exists." });

            var now = DateTime.UtcNow;

            var svc = new ClinicService
            {
                ClinicId = clinicId,
                DepartmentId = request.DepartmentId,
                Name = request.Name,
                Description = request.Description,
                DefaultPrice = request.DefaultPrice,
                TaxPercentage = request.TaxPercentage,
                IsActive = true,
                IsDeleted = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            await _serviceRepository.AddAsync(svc);
            await _serviceRepository.SaveChangesAsync();

            var response = new ClinicServiceResponse
            {
                ServiceId = svc.ServiceId,
                ClinicId = svc.ClinicId,
                DepartmentId = svc.DepartmentId,
                Name = svc.Name,
                Description = svc.Description,
                DefaultPrice = svc.DefaultPrice,
                TaxPercentage = svc.TaxPercentage,
                IsActive = svc.IsActive
            };

            return CreatedAtAction(nameof(GetService), new { id = svc.ServiceId }, response);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateService(int id, [FromBody] UpdateClinicServiceRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var svc = await _serviceRepository.GetByIdAsync(id, clinicId);
            if (svc == null)
                return NotFound();

            // Name uniqueness check if changed
            if (!string.Equals(svc.Name, request.Name, StringComparison.OrdinalIgnoreCase) &&
                await _serviceRepository.NameExistsAsync(clinicId, request.Name))
            {
                return BadRequest(new { message = "Service name already exists." });
            }

            svc.DepartmentId = request.DepartmentId;
            svc.Name = request.Name;
            svc.Description = request.Description;
            svc.DefaultPrice = request.DefaultPrice;
            svc.TaxPercentage = request.TaxPercentage;
            svc.IsActive = request.IsActive;
            svc.UpdatedByUserId = _currentUser.UserId;
            svc.UpdatedDate = DateTime.UtcNow;

            await _serviceRepository.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteService(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var svc = await _serviceRepository.GetByIdAsync(id, _currentUser.ClinicId.Value);
            if (svc == null)
                return NotFound();

            svc.IsDeleted = true;
            svc.IsActive = false;
            svc.UpdatedByUserId = _currentUser.UserId;
            svc.UpdatedDate = DateTime.UtcNow;

            await _serviceRepository.SaveChangesAsync();

            return NoContent();
        }
    }
}
