namespace CHMS.Models.Users
{
    public class CreateClinicUserRequest
    {
        public string FirstName { get; set; } = string.Empty;
        public string? LastName { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;

        public string? Gender { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? PhoneNumber { get; set; }

        // Role to assign: Doctor / Receptionist / Billing / ClinicAdmin
        public string RoleName { get; set; } = string.Empty;
    }
}
