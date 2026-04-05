using System.Security.Claims;

namespace CHMS.Infrastructure.Auth
{
    public interface ICurrentUserService
    {
        int? UserId { get; }
        int? ClinicId { get; }
        IReadOnlyList<string> Roles { get; }
        bool IsInRole(string role);
        ClaimsPrincipal? Principal { get; }
    }
}
