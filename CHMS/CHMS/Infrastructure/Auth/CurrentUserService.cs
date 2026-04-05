using System.Security.Claims;

namespace CHMS.Infrastructure.Auth
{
    public class CurrentUserService : ICurrentUserService
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public CurrentUserService(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public ClaimsPrincipal? Principal => _httpContextAccessor.HttpContext?.User;

        public int? UserId
        {
            get
            {
                var userIdClaim = Principal?.FindFirst("userId")
                                  ?? Principal?.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return null;

                return int.TryParse(userIdClaim.Value, out var id) ? id : (int?)null;
            }
        }

        public int? ClinicId
        {
            get
            {
                var clinicClaim = Principal?.FindFirst("clinicId");
                if (clinicClaim == null)
                    return null;

                return int.TryParse(clinicClaim.Value, out var id) ? id : (int?)null;
            }
        }

        public IReadOnlyList<string> Roles =>
            Principal?
                .FindAll(ClaimTypes.Role)
                .Select(c => c.Value)
                .ToList()
            ?? new List<string>();

        public bool IsInRole(string role) =>
            Principal?.IsInRole(role) ?? false;
    }
}
