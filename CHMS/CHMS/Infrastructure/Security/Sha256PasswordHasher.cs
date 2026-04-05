using System.Security.Cryptography;
using System.Text;

namespace CHMS.Infrastructure.Security
{
    public class Sha256PasswordHasher : IPasswordHasher
    {
        public string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(password);
            var hash = sha.ComputeHash(bytes);

            // hex uppercase to match SQL CONVERT(..., 2)
            var sb = new StringBuilder(hash.Length * 2);
            foreach (var b in hash)
                sb.Append(b.ToString("X2"));

            return sb.ToString();
        }

        public bool VerifyPassword(string password, string passwordHash)
        {
            var computed = HashPassword(password);
            return string.Equals(computed, passwordHash, StringComparison.Ordinal);
        }
    }
}
