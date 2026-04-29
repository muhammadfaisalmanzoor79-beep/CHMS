using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Documents;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Documents;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Doctor},{RoleNames.Receptionist}")]
    public class DocumentsController : ControllerBase
    {
        private readonly IDocumentRepository _documentRepository;
        private readonly IDocumentStorageService _storageService;
        private readonly ICurrentUserService _currentUser;

        public DocumentsController(
            IDocumentRepository documentRepository,
            IDocumentStorageService storageService,
            ICurrentUserService currentUser)
        {
            _documentRepository = documentRepository;
            _storageService = storageService;
            _currentUser = currentUser;
        }

        // GET: api/Documents/by-patient/5
        [HttpGet("by-patient/{patientId:int}")]
        public async Task<ActionResult<IEnumerable<DocumentResponse>>> GetByPatient(int patientId)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var docs = await _documentRepository.GetByPatientAsync(patientId, clinicId);

            var result = docs.Select(d => new DocumentResponse
            {
                DocumentId = d.DocumentId,
                ClinicId = d.ClinicId,
                PatientId = d.PatientId,
                VisitId = d.VisitId,
                InvoiceId = d.InvoiceId,
                FileName = d.FileName,
                OriginalFileName = d.OriginalFileName,
                ContentType = d.ContentType,
                FileSizeBytes = d.FileSizeBytes,
                DocumentType = d.DocumentType,
                UploadedDate = d.UploadedDate
            });

            return Ok(result);
        }

        // GET: api/Documents/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<DocumentResponse>> GetDocument(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var d = await _documentRepository.GetByIdAsync(id, clinicId);
            if (d == null)
                return NotFound();

            var response = new DocumentResponse
            {
                DocumentId = d.DocumentId,
                ClinicId = d.ClinicId,
                PatientId = d.PatientId,
                VisitId = d.VisitId,
                InvoiceId = d.InvoiceId,
                FileName = d.FileName,
                OriginalFileName = d.OriginalFileName,
                ContentType = d.ContentType,
                FileSizeBytes = d.FileSizeBytes,
                DocumentType = d.DocumentType,
                UploadedDate = d.UploadedDate
            };

            return Ok(response);
        }

        // GET: api/Documents/5/download
        [HttpGet("{id:int}/download")]
        public async Task<IActionResult> Download(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var d = await _documentRepository.GetByIdAsync(id, clinicId);
            if (d == null)
                return NotFound();

            var stream = await _storageService.GetAsync(d.StoragePath);
            if (stream == null)
                return NotFound(new { message = "File not found on storage." });

            return File(stream, d.ContentType, d.OriginalFileName);
        }

        // POST: api/Documents/upload
        [HttpPost("upload")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<DocumentResponse>> Upload([FromForm] UploadDocumentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null || _currentUser.UserId == null)
                return Forbid();

            if (request.File == null || request.File.Length == 0)
                return BadRequest(new { message = "File is required." });

            var documentType = string.IsNullOrWhiteSpace(request.DocumentType)
                ? "Other"
                : request.DocumentType;

            var clinicId = _currentUser.ClinicId.Value;

            var (storagePath, size) = await _storageService.SaveAsync(clinicId, request.File);

            var doc = new Document
            {
                ClinicId = clinicId,
                PatientId = request.PatientId,
                VisitId = request.VisitId,
                InvoiceId = request.InvoiceId,
                FileName = Path.GetFileName(storagePath),
                OriginalFileName = request.File.FileName,
                ContentType = request.File.ContentType,
                FileSizeBytes = size,
                StoragePath = storagePath,
                DocumentType = documentType,
                UploadedByUserId = _currentUser.UserId.Value,
                UploadedDate = DateTime.UtcNow,
                IsDeleted = false
            };

            await _documentRepository.AddAsync(doc);
            await _documentRepository.SaveChangesAsync();

            var response = new DocumentResponse
            {
                DocumentId = doc.DocumentId,
                ClinicId = doc.ClinicId,
                PatientId = doc.PatientId,
                VisitId = doc.VisitId,
                InvoiceId = doc.InvoiceId,
                FileName = doc.FileName,
                OriginalFileName = doc.OriginalFileName,
                ContentType = doc.ContentType,
                FileSizeBytes = doc.FileSizeBytes,
                DocumentType = doc.DocumentType,
                UploadedDate = doc.UploadedDate
            };

            return CreatedAtAction(nameof(GetDocument), new { id = doc.DocumentId }, response);
        }

        // DELETE: api/Documents/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var d = await _documentRepository.GetByIdAsync(id, clinicId);
            if (d == null)
                return NotFound();

            d.IsDeleted = true;

            await _documentRepository.SaveChangesAsync();

            // Optional: also delete physical file
            await _storageService.DeleteAsync(d.StoragePath);

            return NoContent();
        }
    }
}
