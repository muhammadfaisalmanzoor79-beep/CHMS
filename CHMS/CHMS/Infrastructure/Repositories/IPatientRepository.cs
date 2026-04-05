using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IPatientRepository
    {
        Task<List<Patient>> GetByClinicAsync(int clinicId);
        Task<Patient?> GetByIdAsync(int patientId, int clinicId);
        Task<bool> MrnExistsAsync(int clinicId, string mrn);
        Task AddAsync(Patient patient);
        Task SaveChangesAsync();
    }
}
