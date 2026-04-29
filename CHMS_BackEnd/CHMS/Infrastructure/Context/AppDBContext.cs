using CHMS.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace CHMS.Infrastructure.Context
{
    public class AppDBContext : DbContext
    {
        public AppDBContext(DbContextOptions<AppDBContext> options) : base(options) { }

        public DbSet<Clinic> Clinics => Set<Clinic>();
        public DbSet<Role> Roles => Set<Role>();
        public DbSet<User> Users => Set<User>();
        public DbSet<UserRole> UserRoles => Set<UserRole>();
        public DbSet<Patient> Patients => Set<Patient>();
        public DbSet<Department> Departments => Set<Department>();
        public DbSet<ClinicService> ClinicServices => Set<ClinicService>();
        public DbSet<DoctorProfile> DoctorProfiles => Set<DoctorProfile>();
        public DbSet<DoctorAvailability> DoctorAvailabilities => Set<DoctorAvailability>();
        public DbSet<DiagnosisCatalog> DiagnosisCatalog => Set<DiagnosisCatalog>();
        public DbSet<ProcedureCatalog> ProcedureCatalog => Set<ProcedureCatalog>();
        public DbSet<Medicine> Medicines => Set<Medicine>();
        public DbSet<Appointment> Appointments => Set<Appointment>();
        public DbSet<WaitListEntry> WaitListEntries => Set<WaitListEntry>();
        public DbSet<Visit> Visits => Set<Visit>();
        public DbSet<VisitVital> VisitVitals => Set<VisitVital>();
        public DbSet<VisitDiagnosis> VisitDiagnoses => Set<VisitDiagnosis>();
        public DbSet<VisitProcedure> VisitProcedures => Set<VisitProcedure>();
        public DbSet<Prescription> Prescriptions => Set<Prescription>();
        public DbSet<PrescriptionItem> PrescriptionItems => Set<PrescriptionItem>();
        public DbSet<Invoice> Invoices => Set<Invoice>();
        public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<Document> Documents => Set<Document>();
        public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    }
}