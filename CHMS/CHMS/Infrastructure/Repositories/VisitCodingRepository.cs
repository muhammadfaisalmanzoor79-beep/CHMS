using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class VisitCodingRepository : IVisitCodingRepository
    {
        private readonly AppDBContext _context;

        public VisitCodingRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<List<VisitDiagnosis>> GetDiagnosesAsync(int visitId, int clinicId)
        {
            return await _context.VisitDiagnoses
                .Include(vd => vd.Diagnosis)
                .Where(vd => vd.VisitId == visitId && vd.ClinicId == clinicId && !vd.IsDeleted)
                .ToListAsync();
        }

        public async Task<List<VisitProcedure>> GetProceduresAsync(int visitId, int clinicId)
        {
            return await _context.VisitProcedures
                .Include(vp => vp.Procedure)
                .Where(vp => vp.VisitId == visitId && vp.ClinicId == clinicId && !vp.IsDeleted)
                .ToListAsync();
        }

        public async Task AddDiagnosesAsync(IEnumerable<VisitDiagnosis> diagnoses)
        {
            await _context.VisitDiagnoses.AddRangeAsync(diagnoses);
        }

        public async Task AddProceduresAsync(IEnumerable<VisitProcedure> procedures)
        {
            await _context.VisitProcedures.AddRangeAsync(procedures);
        }

        public Task RemoveDiagnosesAsync(IEnumerable<VisitDiagnosis> diagnoses)
        {
            foreach (var d in diagnoses)
            {
                d.IsDeleted = true;
            }

            return Task.CompletedTask;
        }

        public Task RemoveProceduresAsync(IEnumerable<VisitProcedure> procedures)
        {
            foreach (var p in procedures)
            {
                p.IsDeleted = true;
            }

            return Task.CompletedTask;
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
