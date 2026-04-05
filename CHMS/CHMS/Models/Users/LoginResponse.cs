namespace CHMS.Models.Login
{
    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int? ClinicId { get; set; }
        public List<string> Roles { get; set; } = new();
    }
}
