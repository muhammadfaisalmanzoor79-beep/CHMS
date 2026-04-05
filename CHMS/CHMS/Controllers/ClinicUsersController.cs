using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Infrastructure.Security;
using CHMS.Models.Login;
using CHMS.Models.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.ClinicAdmin)]
    public class ClinicUsersController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ICurrentUserService _currentUser;

        public ClinicUsersController(
            IUserRepository userRepository,
            IRoleRepository roleRepository,
            IPasswordHasher passwordHasher,
            ICurrentUserService currentUser)
        {
            _userRepository = userRepository;
            _roleRepository = roleRepository;
            _passwordHasher = passwordHasher;
            _currentUser = currentUser;
        }

        private static readonly string[] AllowedRolesForClinicAdmin =
        {
            RoleNames.ClinicAdmin,
            RoleNames.Doctor,
            RoleNames.Receptionist,
            RoleNames.Billing
        };

        // GET: api/ClinicUsers
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClinicUserResponse>>> GetClinicUsers()
        {
            if (_currentUser.ClinicId == null)
                return Forbid(); // ClinicAdmin must belong to a clinic

            var users = await _userRepository.GetUsersByClinicWithRolesAsync(_currentUser.ClinicId.Value);

            var result = users.Select(u => new ClinicUserResponse
            {
                UserId = u.UserId,
                ClinicId = u.ClinicId,
                FirstName = u.FirstName,
                LastName = u.LastName,
                UserName = u.UserName,
                Email = u.Email,
                PhoneNumber = u.PhoneNumber,
                Gender = u.Gender,
                DateOfBirth = u.DateOfBirth,
                IsActive = u.IsActive,
                Roles = u.UserRoles.Select(ur => ur.Role.Name).ToList(),
                CreatedDate = u.CreatedDate
            });

            return Ok(result);
        }

        // GET: api/ClinicUsers/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<ClinicUserResponse>> GetClinicUser(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var user = await _userRepository.GetByIdWithRolesAsync(id);
            if (user == null || user.ClinicId != _currentUser.ClinicId)
                return NotFound();

            var response = new ClinicUserResponse
            {
                UserId = user.UserId,
                ClinicId = user.ClinicId,
                FirstName = user.FirstName,
                LastName = user.LastName,
                UserName = user.UserName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Gender = user.Gender,
                DateOfBirth = user.DateOfBirth,
                IsActive = user.IsActive,
                Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
                CreatedDate = user.CreatedDate
            };

            return Ok(response);
        }

        // POST: api/ClinicUsers
        [HttpPost]
        public async Task<ActionResult<ClinicUserResponse>> CreateClinicUser([FromBody] CreateClinicUserRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;

            // Role validation
            if (!AllowedRolesForClinicAdmin.Contains(request.RoleName))
                return BadRequest(new { message = "Invalid role for clinic user." });

            // Prevent assigning SuperAdmin
            if (string.Equals(request.RoleName, RoleNames.SuperAdmin, StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { message = "Cannot assign SuperAdmin role." });

            // Uniqueness checks
            if (await _userRepository.IsUserNameExists(request.UserName))
                return BadRequest(new { message = "Username is already taken." });

            if (await _userRepository.IsEmailExists(request.Email))
                return BadRequest(new { message = "Email is already registered." });

            // Get Role entity
            var role = await _roleRepository.GetByNameAsync(request.RoleName);
            if (role == null)
                return BadRequest(new { message = "Role does not exist in the system." });

            var now = DateTime.UtcNow;

            var user = new User
            {
                ClinicId = clinicId,
                FirstName = request.FirstName,
                LastName = request.LastName,
                UserName = request.UserName,
                Email = request.Email,
                PasswordHash = _passwordHasher.HashPassword(request.Password),
                Gender = request.Gender,
                DateOfBirth = request.DateOfBirth,
                PhoneNumber = request.PhoneNumber,
                IsActive = true,
                IsDeleted = false,
                EmailConfirmed = false,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            };

            user.UserRoles.Add(new UserRole
            {
                Role = role,
                CreatedByUserId = _currentUser.UserId,
                CreatedDate = now
            });

            await _userRepository.AddUser(user);
            await _userRepository.SaveChangesAsync();

            var response = new ClinicUserResponse
            {
                UserId = user.UserId,
                ClinicId = user.ClinicId,
                FirstName = user.FirstName,
                LastName = user.LastName,
                UserName = user.UserName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Gender = user.Gender,
                DateOfBirth = user.DateOfBirth,
                IsActive = user.IsActive,
                Roles = new List<string> { role.Name },
                CreatedDate = user.CreatedDate
            };

            return CreatedAtAction(nameof(GetClinicUser), new { id = user.UserId }, response);
        }

        // PUT: api/ClinicUsers/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateClinicUser(int id, [FromBody] UpdateClinicUserRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var user = await _userRepository.GetByIdWithRolesAsync(id);

            if (user == null || user.ClinicId != clinicId)
                return NotFound();

            // Update basic fields
            user.FirstName = request.FirstName;
            user.LastName = request.LastName;
            user.Email = request.Email;
            user.PhoneNumber = request.PhoneNumber;
            user.IsActive = request.IsActive;
            user.UpdatedByUserId = _currentUser.UserId;
            user.UpdatedDate = DateTime.UtcNow;

            // Optional: update role
            if (!string.IsNullOrWhiteSpace(request.RoleName))
            {
                if (!AllowedRolesForClinicAdmin.Contains(request.RoleName))
                    return BadRequest(new { message = "Invalid role for clinic user." });

                // Don't allow SuperAdmin
                if (string.Equals(request.RoleName, RoleNames.SuperAdmin, StringComparison.OrdinalIgnoreCase))
                    return BadRequest(new { message = "Cannot assign SuperAdmin role." });

                var role = await _roleRepository.GetByNameAsync(request.RoleName);
                if (role == null)
                    return BadRequest(new { message = "Role does not exist in the system." });

                // For simplicity: replace all roles with the new single role
                user.UserRoles.Clear();
                user.UserRoles.Add(new UserRole
                {
                    RoleId = role.RoleId,
                    CreatedByUserId = _currentUser.UserId,
                    CreatedDate = DateTime.UtcNow
                });
            }

            await _userRepository.SaveChangesAsync();

            return Ok(new { message = "Updated Successfully" });
        }

        // DELETE: api/ClinicUsers/5  (soft delete)
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteClinicUser(int id)
        {
            if (_currentUser.ClinicId == null)
                return Forbid();

            var clinicId = _currentUser.ClinicId.Value;
            var user = await _userRepository.GetByIdWithRolesAsync(id);

            if (user == null || user.ClinicId != clinicId)
                return NotFound();

            // Optional: prevent deleting yourself
            if (user.UserId == _currentUser.UserId)
                return BadRequest(new { message = "You cannot delete your own account." });

            user.IsDeleted = true;
            user.IsActive = false;
            user.UpdatedByUserId = _currentUser.UserId;
            user.UpdatedDate = DateTime.UtcNow;

            await _userRepository.SaveChangesAsync();

            return Ok(new {message = "Deleted Successfully"});
        }
    }
}
