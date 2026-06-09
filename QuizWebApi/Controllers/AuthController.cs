using System.IdentityModel.Tokens.Jwt;
using System.IO;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using QuizWebApi.Data;
using QuizWebApi.DTOs;
using QuizWebApi.Models;

namespace QuizWebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        // ✅ TOKEN GENERATION
        private string GenerateToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()), // ✅ IMPORTANT
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Email, user.Email),
                // Role may be null if not loaded; fallback to "User"
                new Claim(ClaimTypes.Role, user.Role?.RoleName ?? "User")
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

            var creds = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: "QuizWebApi",
                audience: "Quiz_app",
                claims: claims,
                expires: DateTime.Now.AddMinutes(30),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // ✅ REGISTER
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDTO dto)
        {
            if (await _db.Users.AnyAsync(u => u.Email == dto.Email))
                return BadRequest("Email already exists");

            if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
                return BadRequest("Username already exists");

            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                RoleId = 2
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return Ok(new { message = "Registered successfully" });
        }

        // ✅ LOGIN
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDTO dto)
        {
            try
            {
                var user = await _db.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.Email == dto.Email);

                if (user == null ||
                    !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                    return Unauthorized("Invalid credentials");

                if (!user.IsActive)
                    return Unauthorized("Account deactivated");

                var token = GenerateToken(user);

                return Ok(new AuthResponseDTO
                {
                    Token = token,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role?.RoleName ?? "User",
                    UserId = user.UserId
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine("LOGIN ERROR: " + ex.ToString());
                return StatusCode(500, "Server error during login");
            }
        }

        // ✅ GET PROFILE (FIXED)
        [HttpGet("profile")]
[Authorize]
public async Task<IActionResult> GetProfile()
{
    var userId = int.Parse(
        User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    var user = await _db.Users
        .Include(u => u.Role)
        .FirstOrDefaultAsync(u => u.UserId == userId);
    if (user == null) return NotFound();
    return Ok(new
    {
        userId = user.UserId,
        username = user.Username,
        email = user.Email,
        role = user.Role.RoleName,
        profilePicture = user.ProfilePicture,
        createdAt = user.CreatedAt
    });
}


        // ✅ UPDATE PROFILE (FIXED)
        [HttpPut("profile")]
[Authorize]
public async Task<IActionResult> UpdateProfile(UpdateProfileDTO dto)
{
    var userId = int.Parse(
        User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    var user = await _db.Users.FindAsync(userId);
    if (user == null) return NotFound();
 
    if (!string.IsNullOrEmpty(dto.Username))
        user.Username = dto.Username;
 
    if (!string.IsNullOrEmpty(dto.ProfilePicture))
        user.ProfilePicture = dto.ProfilePicture;
 
    if (!string.IsNullOrEmpty(dto.NewPassword))
    {
        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
            return BadRequest("Current password is incorrect");
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
    }
 
    user.UpdatedAt = DateTime.UtcNow;
    await _db.SaveChangesAsync();
    return Ok(new { message = "Profile updated successfully" });
}
 
    }
}
