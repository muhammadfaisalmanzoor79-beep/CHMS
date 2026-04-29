namespace CHMS.Infrastructure.Documents
{
    public interface IDocumentStorageService
    {
        Task<(string storagePath, long size)> SaveAsync(int clinicId, IFormFile file, CancellationToken cancellationToken = default);
        Task<Stream?> GetAsync(string storagePath);
        Task DeleteAsync(string storagePath);
    }
}
