using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.InVoices;
using CHMS.Models.Login;
using CHMS.Models.Payments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Billing}")]
    public class PaymentsController : ControllerBase
    {
        private readonly IPaymentRepository _paymentRepository;
        private readonly IInvoiceRepository _invoiceRepository;
        private readonly ICurrentUserService _currentUser;

        public PaymentsController(
            IPaymentRepository paymentRepository,
            IInvoiceRepository invoiceRepository,
            ICurrentUserService currentUser)
        {
            _paymentRepository = paymentRepository;
            _invoiceRepository = invoiceRepository;
            _currentUser = currentUser;
        }

        // GET: api/Payments/by-invoice/5
        [HttpGet("by-invoice/{invoiceId:int}")]
        public async Task<ActionResult<IEnumerable<PaymentResponse>>> GetByInvoice(int invoiceId)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var payments = await _paymentRepository.GetByInvoiceAsync(invoiceId, clinicId);

            var result = payments.Select(p => new PaymentResponse
            {
                PaymentId = p.PaymentId,
                InvoiceId = p.InvoiceId,
                PaymentDate = p.PaymentDate,
                Amount = p.Amount,
                PaymentMethod = p.PaymentMethod,
                ReferenceNumber = p.ReferenceNumber,
                Notes = p.Notes
            });

            return Ok(result);
        }

        // POST: api/Payments/by-invoice/5
        [HttpPost("by-invoice/{invoiceId:int}")]
        public async Task<IActionResult> CreatePayment(int invoiceId, [FromBody] CreatePaymentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var invoice = await _invoiceRepository.GetByIdWithItemsAsync(invoiceId, clinicId);
            if (invoice == null)
                return NotFound(new { message = "Invoice not found." });

            if (invoice.Status == InvoiceStatuses.Cancelled)
                return BadRequest(new { message = "Cannot add payment to a cancelled invoice." });

            var payment = new Payment
            {
                ClinicId = clinicId,
                InvoiceId = invoiceId,
                PaymentDate = request.PaymentDate == default ? DateTime.UtcNow : request.PaymentDate,
                Amount = request.Amount,
                PaymentMethod = request.PaymentMethod,
                ReferenceNumber = request.ReferenceNumber,
                Notes = request.Notes,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = DateTime.UtcNow
            };

            // Update invoice financials
            invoice.AmountPaid += request.Amount;
            invoice.BalanceAmount = invoice.TotalAmount - invoice.AmountPaid;

            if (invoice.BalanceAmount <= 0)
            {
                invoice.BalanceAmount = 0;
                invoice.Status = InvoiceStatuses.Paid;
            }
            else if (invoice.AmountPaid > 0)
            {
                invoice.Status = InvoiceStatuses.PartiallyPaid;
            }
            else
            {
                invoice.Status = InvoiceStatuses.Unpaid;
            }

            await _paymentRepository.AddAsync(payment);
            await _paymentRepository.SaveChangesAsync();   // includes invoice changes because same context

            return NoContent();
        }
    }
}
