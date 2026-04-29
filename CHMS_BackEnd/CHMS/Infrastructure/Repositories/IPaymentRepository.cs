using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IPaymentRepository
    {
        Task<List<Payment>> GetByInvoiceAsync(int invoiceId, int clinicId);
        Task AddAsync(Payment payment);
        Task SaveChangesAsync();
    }
}
