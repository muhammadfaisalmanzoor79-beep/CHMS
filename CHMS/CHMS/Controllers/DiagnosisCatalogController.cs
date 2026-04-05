using CHMS.Infrastructure.Repositories;
using CHMS.Models.Diagnosis;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // any authenticated user can search
    public class DiagnosisCatalogController : ControllerBase
    {
        private readonly IDiagnosisCatalogRepository _repository;

        public DiagnosisCatalogController(IDiagnosisCatalogRepository repository)
        {
            _repository = repository;
        }

        // GET: api/DiagnosisCatalog?search=fever&page=1&pageSize=20
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DiagnosisItemResponse>>> Search(
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0 || pageSize > 100) pageSize = 20;

            var items = await _repository.SearchAsync(search, page, pageSize);

            var result = items.Select(d => new DiagnosisItemResponse
            {
                DiagnosisId = d.DiagnosisId,
                Code = d.Code,
                Name = d.Name,
                Description = d.Description
            });

            return Ok(result);
        }
    }
}
