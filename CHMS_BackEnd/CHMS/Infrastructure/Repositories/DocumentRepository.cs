using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class DocumentRepository : IDocumentRepository
    {
        private readonly AppDBContext _context;

        public DocumentRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<Document?> GetByIdAsync(int id, int clinicId)
        {
            return await _context.Documents
                .FirstOrDefaultAsync(d => d.DocumentId == id && d.ClinicId == clinicId && !d.IsDeleted);
        }

        public async Task<List<Document>> GetByPatientAsync(int patientId, int clinicId)
        {
            return await _context.Documents
                .Where(d => d.ClinicId == clinicId && d.PatientId == patientId && !d.IsDeleted)
                .OrderByDescending(d => d.UploadedDate)
                .ToListAsync();
        }

        public async Task AddAsync(Document document)
        {
            await _context.Documents.AddAsync(document);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
