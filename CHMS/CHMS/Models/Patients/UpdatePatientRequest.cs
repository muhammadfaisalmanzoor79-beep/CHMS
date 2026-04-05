namespace CHMS.Models.Patients
{
    public class UpdatePatientRequest
    {
        // We won’t allow changing MRN for now (common in healthcare)
        public string FirstName { get; set; } = string.Empty;
        public string? LastName { get; set; }
        public string? Gender { get; set; }
        public DateTime? DateOfBirth { get; set; }

        public string? PhoneNumber { get; set; }
        public string? Email { get; set; }

        public string? AddressLine1 { get; set; }
        public string? AddressLine2 { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }
        public string? PostalCode { get; set; }
        public string? Country { get; set; }

        public string? MaritalStatus { get; set; }
        public string? Occupation { get; set; }

        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyContactRelation { get; set; }

        public string? InsuranceProvider { get; set; }
        public string? InsurancePolicyNumber { get; set; }
        public DateTime? InsuranceExpiryDate { get; set; }

        public string? Notes { get; set; }
        public bool IsActive { get; set; } = true; // if you later add IsActive to Patient
    }
}
