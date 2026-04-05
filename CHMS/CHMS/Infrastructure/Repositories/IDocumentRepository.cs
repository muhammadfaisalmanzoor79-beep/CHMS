
using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IDocumentRepository
    {
        Task<Document?> GetByIdAsync(int id, int clinicId);
        Task<List<Document>> GetByPatientAsync(int patientId, int clinicId);
        Task AddAsync(Document document);
        Task SaveChangesAsync();
    }
}
