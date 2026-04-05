using CHMS.Infrastructure.Entities;

namespace CHMS.Infrastructure.Repositories
{
    public interface IUserRepository
    {
        Task<User?> GetByUserNameWithRoles(string userName);
        Task<bool> IsUserNameExists(string userName);
        Task<bool> IsEmailExists(string email);
        Task AddUser(User user);
        Task SaveChangesAsync();
        Task<List<User>> GetUsersByClinicWithRolesAsync(int clinicId);
        Task<User?> GetByIdWithRolesAsync(int userId);
    }
}
