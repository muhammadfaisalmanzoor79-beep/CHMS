using CHMS.Infrastructure.Context;
using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Repositories
{
    public class InvoiceRepository : IInvoiceRepository
    {
        private readonly AppDBContext _context;

        public InvoiceRepository(AppDBContext context)
        {
            _context = context;
        }

        public async Task<Invoice?> GetByIdWithItemsAsync(int invoiceId, int clinicId)
        {
            return await _context.Invoices
                .Include(i => i.Patient)
                .Include(i => i.Visit)
                .Include(i => i.Items)
                    .ThenInclude(ii => ii.Service)
                .FirstOrDefaultAsync(i => i.InvoiceId == invoiceId
                                          && i.ClinicId == clinicId
                                          && !i.IsDeleted);
        }

        public async Task<List<Invoice>> GetByClinicAsync(int clinicId, int? patientId = null)
        {
            var query = _context.Invoices
                .Include(i => i.Patient)
                .Where(i => i.ClinicId == clinicId && !i.IsDeleted);

            if (patientId.HasValue)
                query = query.Where(i => i.PatientId == patientId.Value);

            return await query
                .OrderByDescending(i => i.InvoiceDate)
                .ToListAsync();
        }

        public async Task AddAsync(Invoice invoice)
        {
            await _context.Invoices.AddAsync(invoice);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
