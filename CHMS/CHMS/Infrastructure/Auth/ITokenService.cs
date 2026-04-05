using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Auth
{
    public interface ITokenService
    {
        string GenerateToken(User user, IEnumerable<string> roles);
    }
}
