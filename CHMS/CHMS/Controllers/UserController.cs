// CHMS/Controllers/UserController.cs
using CHMS.Infrastructure.Auth;
using CHMS.Infrastructure.Entities;
using CHMS.Infrastructure.Repositories;
using CHMS.Infrastructure.Security;
using CHMS.Models.Login;
using Microsoft.AspNetCore.Mvc;

namespace CHMS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ITokenService _tokenService;

        public UserController(
            IUserRepository userRepository,
            IPasswordHasher passwordHasher,
            ITokenService tokenService)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _userRepository.GetByUserNameWithRoles(request.UserName);
            if (user == null)
                return Unauthorized(new { message = "Invalid username or password." });

            if (!_passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid username or password." });

            var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
            var token = _tokenService.GenerateToken(user, roles);

            var response = new LoginResponse
            {
                Token = token,
                UserId = user.UserId,
                UserName = user.UserName,
                Email = user.Email,
                ClinicId = user.ClinicId,
                Roles = roles
            };

            return Ok(response);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterUserRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (request.ClinicId == null)
                return BadRequest(new { message = "ClinicId is required." });

            if (await _userRepository.IsUserNameExists(request.UserName))
                return BadRequest(new { message = "Username is already taken." });

            if (await _userRepository.IsEmailExists(request.Email))
                return BadRequest(new { message = "Email is already registered." });

            var user = new User
            {
                ClinicId = (int)request.ClinicId,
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
                CreatedDate = DateTime.UtcNow
            };

            await _userRepository.AddUser(user);
            await _userRepository.SaveChangesAsync();

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.Email,
                user.ClinicId
            });
        }

    }
}