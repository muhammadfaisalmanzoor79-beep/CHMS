using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IVisitCodingRepository
    {
        Task<List<VisitDiagnosis>> GetDiagnosesAsync(int visitId, int clinicId);
        Task<List<VisitProcedure>> GetProceduresAsync(int visitId, int clinicId);

        Task AddDiagnosesAsync(IEnumerable<VisitDiagnosis> diagnoses);
        Task AddProceduresAsync(IEnumerable<VisitProcedure> procedures);

        Task RemoveDiagnosesAsync(IEnumerable<VisitDiagnosis> diagnoses);
        Task RemoveProceduresAsync(IEnumerable<VisitProcedure> procedures);

        Task SaveChangesAsync();
    }
}
