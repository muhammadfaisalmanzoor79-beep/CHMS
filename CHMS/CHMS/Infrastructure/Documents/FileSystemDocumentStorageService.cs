namespace CHMS.Infrastructure.Documents
{
    public class FileSystemDocumentStorageService : IDocumentStorageService
    {
        private readonly string _rootPath;

        public FileSystemDocumentStorageService(IWebHostEnvironment env)
        {
            // store under wwwroot/uploads
            _rootPath = Path.Combine(env.WebRootPath ?? env.ContentRootPath, "uploads");
            if (!Directory.Exists(_rootPath))
            {
                Directory.CreateDirectory(_rootPath);
            }
        }

        public async Task<(string storagePath, long size)> SaveAsync(int clinicId, IFormFile file, CancellationToken cancellationToken = default)
        {
            var folder = Path.Combine(_rootPath, clinicId.ToString(), DateTime.UtcNow.ToString("yyyy"), DateTime.UtcNow.ToString("MM"));
            Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(file.FileName)}";
            var fullPath = Path.Combine(folder, fileName);

            await using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream, cancellationToken);
            }

            // Store relative path from root
            var relativePath = Path.GetRelativePath(_rootPath, fullPath);
            return (relativePath.Replace('\\', '/'), file.Length);
        }

        public async Task<Stream?> GetAsync(string storagePath)
        {
            var fullPath = Path.Combine(_rootPath, storagePath.Replace('/', Path.DirectorySeparatorChar));
            if (!File.Exists(fullPath))
                return null;

            var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read);
            return await Task.FromResult<Stream>(stream);
        }

        public async Task DeleteAsync(string storagePath)
        {
            var fullPath = Path.Combine(_rootPath, storagePath.Replace('/', Path.DirectorySeparatorChar));
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
            }
            await Task.CompletedTask;
        }
    }
}
