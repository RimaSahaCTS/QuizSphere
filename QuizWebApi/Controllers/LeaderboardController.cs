using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuizWebApi.Data;
 
namespace QuizWebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LeaderboardController : ControllerBase
    {
        private readonly AppDbContext _db;
        public LeaderboardController(AppDbContext db) { _db = db; }
 
        [HttpGet("{quizId}")]
        public async Task<IActionResult> GetLeaderboard(int quizId)
        {
            try
            {
                var leaderboard = await _db.Results
                    .Include(r => r.QuizAttempt)
                        .ThenInclude(a => a.User)
                    .Include(r => r.QuizAttempt)
                        .ThenInclude(a => a.Quiz)
                    .Where(r => r.QuizAttempt.QuizId == quizId
                        && r.QuizAttempt.Status == "submitted")
                    .OrderByDescending(r => r.Percentage)
                    .ThenByDescending(r => r.TotalScore)
                    .Take(10)
                    .Select(r => new {
                        username = r.QuizAttempt.User.Username,
                        totalScore = r.TotalScore,
                        maxScore = r.MaxScore,
                        percentage = r.Percentage,
                        isPassed = r.IsPassed,
                        completedAt = r.GeneratedAt
                    })
                    .ToListAsync();
 
                return Ok(leaderboard);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
 
        [HttpGet("global")]
        public async Task<IActionResult> GetGlobalLeaderboard()
        {
            try
            {
                var leaderboard = await _db.Results
                    .Include(r => r.QuizAttempt)
                        .ThenInclude(a => a.User)
                    .Include(r => r.QuizAttempt)
                        .ThenInclude(a => a.Quiz)
                    .Where(r => r.QuizAttempt.Status == "submitted")
                    .GroupBy(r => r.QuizAttempt.UserId)
                    .Select(g => new {
                        username = g.First().QuizAttempt.User.Username,
                        totalQuizzes = g.Count(),
                        avgPercentage = g.Average(r => r.Percentage),
                        totalScore = g.Sum(r => r.TotalScore),
                        passedQuizzes = g.Count(r => r.IsPassed)
                    })
                    .OrderByDescending(x => x.avgPercentage)
                    .Take(10)
                    .ToListAsync();
 
                return Ok(leaderboard);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}