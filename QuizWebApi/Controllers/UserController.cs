using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuizWebApi.Data;
 
namespace QuizWebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _db;
        public UsersController(AppDbContext db) { _db = db; }
 
        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            try
            {
                var users = await _db.Users
                    .Include(u => u.Role)
                    .Where(u => u.Role.RoleName != "Admin") // Exclude Admins
                    .Select(u => new
                    {
                        userId = u.UserId,
                        username = u.Username,
                        email = u.Email,
                        role = u.Role.RoleName,
                        isActive = u.IsActive,
                        createdAt = u.CreatedAt,
                        totalAttempts = _db.QuizAttempts.Count(a => a.UserId == u.UserId),
                        completedAttempts = _db.QuizAttempts.Count(a =>
                            a.UserId == u.UserId && a.Status == "submitted"),
                        passedQuizzes = _db.Results.Count(r =>
                            r.QuizAttempt.UserId == u.UserId && r.IsPassed)
                    })
                    .OrderByDescending(u => u.createdAt)
                    .ToListAsync();
 
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
 
        [HttpGet("{id}/attempts")]
        public async Task<IActionResult> GetUserAttempts(int id)
        {
            try
            {   
                var userExists = await _db.Users.AnyAsync(u => u.UserId == id);
                if (!userExists) return NotFound("User not found");

                var attempts = await _db.QuizAttempts
                    .Where(a => a.UserId == id && a.Status == "submitted")
                    .Include(a => a.Quiz)
                    .Include(a => a.Result)
                    .OrderByDescending(a => a.StartedAt)
                    .ToListAsync();
                    var result = attempts
                    .Select(a => new
                    {
                        attemptId = a.AttemptId,
                        quizTitle = a.Quiz != null ? a.Quiz.Title : "Quiz" ,
                        status = a.Status,
                        startedAt = a.StartedAt,
                        submittedAt = a.SubmittedAt,
                        result = a.Result == null ? null : new
                        {
                            totalScore = a.Result.TotalScore,
                            maxScore = a.Result.MaxScore,
                            percentage = a.Result.Percentage,
                            isPassed = a.Result.IsPassed
                        }
                    });
                
 
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
 
        [HttpPut("{id}/toggle-status")]
        public async Task<IActionResult> ToggleUserStatus(int id)
        {
            try
            {
                var user = await _db.Users.FindAsync(id);
                if (user == null) return NotFound("User not found");
                user.IsActive = !user.IsActive;
                await _db.SaveChangesAsync();
                return Ok(new { message = "Status updated", isActive = user.IsActive });
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
            
        }
    }
}