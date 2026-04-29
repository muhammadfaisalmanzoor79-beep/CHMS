using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Models.Invoices;
using CHMS.Models.InVoices;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = $"{RoleNames.ClinicAdmin},{RoleNames.Billing}")]
    public class InvoicesController : ControllerBase
    {
        private readonly IInvoiceRepository _invoiceRepository;
        private readonly IClinicServiceRepository _serviceRepository;
        private readonly IPatientRepository _patientRepository;
        private readonly ICurrentUserService _currentUser;

        public InvoicesController(
            IInvoiceRepository invoiceRepository,
            IClinicServiceRepository serviceRepository,
            IPatientRepository patientRepository,
            ICurrentUserService currentUser)
        {
            _invoiceRepository = invoiceRepository;
            _serviceRepository = serviceRepository;
            _patientRepository = patientRepository;
            _currentUser = currentUser;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<InvoiceResponse>>> GetInvoices(
            [FromQuery] int? patientId)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var invoices = await _invoiceRepository.GetByClinicAsync(_currentUser.ClinicId.Value, patientId);

            var result = invoices.Select(i => new InvoiceResponse
            {
                InvoiceId = i.InvoiceId,
                InvoiceNumber = i.InvoiceNumber,
                ClinicId = i.ClinicId,
                PatientId = i.PatientId,
                PatientName = i.Patient.FirstName + " " + i.Patient.LastName,
                VisitId = i.VisitId,
                InvoiceDate = i.InvoiceDate,
                SubTotal = i.SubTotal,
                DiscountAmount = i.DiscountAmount,
                TaxAmount = i.TaxAmount,
                TotalAmount = i.TotalAmount,
                AmountPaid = i.AmountPaid,
                BalanceAmount = i.BalanceAmount,
                Status = i.Status,
                Notes = i.Notes
            });

            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<InvoiceResponse>> GetInvoice(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var invoice = await _invoiceRepository.GetByIdWithItemsAsync(id, _currentUser.ClinicId.Value);
            if (invoice == null)
                return NotFound();

            var response = MapToResponse(invoice);
            return Ok(response);
        }

        [HttpPost]
        public async Task<ActionResult<InvoiceResponse>> CreateInvoice([FromBody] CreateInvoiceRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            var patient = await _patientRepository.GetByIdAsync(request.PatientId, clinicId);
            if (patient == null)
                return BadRequest(new { message = "Patient not found in this clinic." });

            var now = DateTime.UtcNow;

            // Simple invoice number generation: INV-<ticks>
            var invoiceNumber = $"INV-{DateTime.UtcNow.Ticks}";

            var invoice = new Invoice
            {
                ClinicId = clinicId,
                PatientId = request.PatientId,
                VisitId = request.VisitId,
                InvoiceNumber = invoiceNumber,
                InvoiceDate = request.InvoiceDate == default ? now : request.InvoiceDate,
                Notes = request.Notes,
                Status = InvoiceStatuses.Unpaid,
                IsDeleted = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            decimal subtotal = 0m;
            decimal totalDiscount = 0m;
            decimal totalTax = 0m;

            foreach (var itemReq in request.Items)
            {
                string description = itemReq.Description;
                if (itemReq.ServiceId.HasValue)
                {
                    var svc = await _serviceRepository.GetByIdAsync(itemReq.ServiceId.Value, clinicId);
                    if (svc == null)
                        return BadRequest(new { message = $"ServiceId {itemReq.ServiceId.Value} not found." });

                    if (string.IsNullOrWhiteSpace(description))
                        description = svc.Name;
                }

                var lineBase = itemReq.Quantity * itemReq.UnitPrice;
                var lineDiscount = itemReq.DiscountAmount;
                var lineTax = itemReq.TaxAmount;
                var lineTotal = lineBase - lineDiscount + lineTax;

                subtotal += lineBase;
                totalDiscount += lineDiscount;
                totalTax += lineTax;

                invoice.Items.Add(new InvoiceItem
                {
                    ServiceId = itemReq.ServiceId,
                    Description = description,
                    Quantity = itemReq.Quantity,
                    UnitPrice = itemReq.UnitPrice,
                    DiscountAmount = lineDiscount,
                    TaxAmount = lineTax,
                    LineTotal = lineTotal
                });
            }

            invoice.SubTotal = subtotal;
            invoice.DiscountAmount = totalDiscount;
            invoice.TaxAmount = totalTax;
            invoice.TotalAmount = subtotal - totalDiscount + totalTax;
            invoice.AmountPaid = 0m;
            invoice.BalanceAmount = invoice.TotalAmount;

            await _invoiceRepository.AddAsync(invoice);
            await _invoiceRepository.SaveChangesAsync();

            var saved = await _invoiceRepository.GetByIdWithItemsAsync(invoice.InvoiceId, clinicId);
            var response = MapToResponse(saved!);

            return CreatedAtAction(nameof(GetInvoice), new { id = response.InvoiceId }, response);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> CancelInvoice(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var invoice = await _invoiceRepository.GetByIdWithItemsAsync(id, _currentUser.ClinicId.Value);
            if (invoice == null)
                return NotFound();

            invoice.Status = InvoiceStatuses.Cancelled;
            invoice.IsDeleted = true;
            invoice.UpdatedByUserId = _currentUser.UserId;
            invoice.UpdatedDate = DateTime.UtcNow;

            await _invoiceRepository.SaveChangesAsync();

            return NoContent();
        }

        private static InvoiceResponse MapToResponse(Invoice i)
        {
            return new InvoiceResponse
            {
                InvoiceId = i.InvoiceId,
                InvoiceNumber = i.InvoiceNumber,
                ClinicId = i.ClinicId,
                PatientId = i.PatientId,
                PatientName = i.Patient.FirstName + " " + i.Patient.LastName,
                VisitId = i.VisitId,
                InvoiceDate = i.InvoiceDate,
                SubTotal = i.SubTotal,
                DiscountAmount = i.DiscountAmount,
                TaxAmount = i.TaxAmount,
                TotalAmount = i.TotalAmount,
                AmountPaid = i.AmountPaid,
                BalanceAmount = i.BalanceAmount,
                Status = i.Status,
                Notes = i.Notes,
                Items = i.Items.Select(ii => new InvoiceItemResponse
                {
                    InvoiceItemId = ii.InvoiceItemId,
                    ServiceId = ii.ServiceId,
                    Description = ii.Description,
                    Quantity = ii.Quantity,
                    UnitPrice = ii.UnitPrice,
                    DiscountAmount = ii.DiscountAmount,
                    TaxAmount = ii.TaxAmount,
                    LineTotal = ii.LineTotal
                }).ToList()
            };
        }
    }
}
