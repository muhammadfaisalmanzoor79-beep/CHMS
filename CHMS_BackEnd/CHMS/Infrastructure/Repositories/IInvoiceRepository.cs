using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IInvoiceRepository
    {
        Task<Invoice?> GetByIdWithItemsAsync(int invoiceId, int clinicId);
        Task<List<Invoice>> GetByClinicAsync(int clinicId, int? patientId = null);
        Task AddAsync(Invoice invoice);
        Task SaveChangesAsync();
    }
}
