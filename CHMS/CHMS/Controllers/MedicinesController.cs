using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Medicines;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // any authenticated user
    public class MedicinesController : ControllerBase
    {
        private readonly IMedicineRepository _medicineRepository;
        private readonly ICurrentUserService _currentUser;

        public MedicinesController(IMedicineRepository medicineRepository, ICurrentUserService currentUser)
        {
            _medicineRepository = medicineRepository;
            _currentUser = currentUser;
        }

        // GET: api/Medicines?search=para&page=1&pageSize=20
        [HttpGet]
        public async Task<ActionResult<IEnumerable<MedicineItemResponse>>> Search(
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0 || pageSize > 100) pageSize = 20;

            var clinicId = _currentUser.ClinicId;
            var medicines = await _medicineRepository.SearchAsync(clinicId, search, page, pageSize);

            var result = medicines.Select(m => new MedicineItemResponse
            {
                MedicineId = m.MedicineId,
                Name = m.Name,
                GenericName = m.GenericName,
                Strength = m.Strength,
                Form = m.Form
            });

            return Ok(result);
        }
    }
}
