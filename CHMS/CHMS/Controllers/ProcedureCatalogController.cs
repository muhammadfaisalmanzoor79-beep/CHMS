using CHMS.Infrastructure.Repositories;
using CHMS.Models.Procedures;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // any authenticated user
    public class ProcedureCatalogController : ControllerBase
    {
        private readonly IProcedureCatalogRepository _repository;

        public ProcedureCatalogController(IProcedureCatalogRepository repository)
        {
            _repository = repository;
        }

        // GET: api/ProcedureCatalog?search=ct&page=1&pageSize=20
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProcedureItemResponse>>> Search(
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0 || pageSize > 100) pageSize = 20;

            var items = await _repository.SearchAsync(search, page, pageSize);

            var result = items.Select(p => new ProcedureItemResponse
            {
                ProcedureId = p.ProcedureId,
                Code = p.Code,
                Name = p.Name,
                Description = p.Description
            });

            return Ok(result);
        }
    }
}
