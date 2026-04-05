namespace CHMS.Models.Users
{
    public class UpdateClinicUserRequest
    {
        public string FirstName { get; set; } = string.Empty;
        public string? LastName { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public bool IsActive { get; set; }

        // Optional: allow changing role
        public string? RoleName { get; set; }
    }
}
