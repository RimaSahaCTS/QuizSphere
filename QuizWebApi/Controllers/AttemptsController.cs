using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuizWebApi.Data;
using QuizWebApi.DTOs;
using QuizWebApi.Models;

namespace QuizWebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AttemptsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AttemptsController(AppDbContext db)
        {
            _db = db;
        }

        // ✅ Safe UserId extraction
        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
                throw new Exception("User ID claim not found");

            return int.Parse(userIdClaim.Value);
        }

        // ✅ Start attempt
        [HttpPost("start")]
        public async Task<IActionResult> Start(StartAttemptDTO dto)
        {
            try
            {
                var quiz = await _db.Quizzes.FindAsync(dto.QuizId);
                if (quiz == null)
                    return NotFound($"Quiz {dto.QuizId} not found");

                // Only reuse IN-PROGRESS attempts, never submitted ones
                var existing = await _db.QuizAttempts
                    .FirstOrDefaultAsync(a =>
                        a.UserId == GetUserId() &&
                        a.QuizId == dto.QuizId &&
                        a.Status == "in-progress");

                if (existing != null)
                    return Ok(new { attemptId = existing.AttemptId });

                // Always create new attempt
                var attempt = new QuizAttempt
                {
                    UserId = GetUserId(),
                    QuizId = dto.QuizId,
                    Status = "in-progress",
                    StartedAt = DateTime.UtcNow
                };
                _db.QuizAttempts.Add(attempt);
                await _db.SaveChangesAsync();
                return Ok(new { attemptId = attempt.AttemptId });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Start error: {ex.Message}");
            }
        }

        // ✅ Submit answer (FIXED LOGIC BUG)
        [HttpPost("{attemptId}/answer")]
        public async Task<IActionResult> Answer(int attemptId, [FromBody] SubmitAnswerDTO dto)
        {
            try
            {
                Console.WriteLine("Incoming Answer Request:");
                Console.WriteLine($"AttemptId: {attemptId}");
                Console.WriteLine($"QuestionId: {dto.QuestionId}");
                Console.WriteLine($"SelectedOptionId: {dto.SelectedOptionId}");

                if (dto == null || dto.SelectedOptionId == 0 || dto.QuestionId == 0)
                    return BadRequest("Invalid payload");

                var question = await _db.Questions
                    .FirstOrDefaultAsync(q => q.QuestionId == dto.QuestionId);

                if (question == null)
                    return BadRequest("Question not found");

                var option = await _db.Options
                    .FirstOrDefaultAsync(o => o.OptionId == dto.SelectedOptionId);

                if (option == null)
                    return BadRequest("Option not found");

                // ✅ Ensure option belongs to question
                if (option.QuestionId != dto.QuestionId)
                    return BadRequest("Option does not belong to this question");

                // 🎯 FIX: Explicitly target the answer that matches BOTH the attempt ID AND question ID
                var existing = await _db.Answers
                    .FirstOrDefaultAsync(a => a.AttemptId == attemptId && a.QuestionId == dto.QuestionId);

                // ✅ Safe marks handling
                int marks = question.Marks;

                if (existing != null)
                {
                    existing.SelectedOptionId = dto.SelectedOptionId;
                    existing.IsCorrect = option.IsCorrect;
                    existing.MarksAwarded = option.IsCorrect ? marks : 0;

                    _db.Answers.Update(existing);
                }
                else
                {
                    var answer = new Answer
                    {
                        AttemptId = attemptId,
                        QuestionId = dto.QuestionId,
                        SelectedOptionId = dto.SelectedOptionId,
                        IsCorrect = option.IsCorrect,
                        MarksAwarded = option.IsCorrect ? marks : 0
                    };

                    _db.Answers.Add(answer);
                }

                await _db.SaveChangesAsync();

                Console.WriteLine("✅ Answer stored successfully");

                return Ok(new { isCorrect = option.IsCorrect });
            }
            catch (Exception ex)
            {
                Console.WriteLine("❌ FULL ERROR: " + ex.ToString());

                return StatusCode(500, new {
                    message = "Internal Server Error",
                    error = ex.Message
                });
            }
        }

        // ✅ Submit quiz
        [HttpPost("{attemptId}/submit")]
        public async Task<IActionResult> Submit(int attemptId)
        {
            var attempt = await _db.QuizAttempts
                .Include(a => a.Quiz)
                .FirstOrDefaultAsync(a => a.AttemptId == attemptId);

            if (attempt == null)
                return NotFound();

            // ✅ Fetch answers separately
            var answers = await _db.Answers
                .Where(a => a.AttemptId == attemptId)
                .ToListAsync();

            Console.WriteLine("✅ Answers Count: " + answers.Count);

            int totalScore = answers.Sum(a => a.MarksAwarded);
            int maxScore = attempt.Quiz.TotalMarks;

            decimal pct = maxScore > 0
                ? Math.Round((decimal)totalScore / maxScore * 100, 2)
                : 0;

            attempt.Status = "submitted";
            attempt.SubmittedAt = DateTime.UtcNow;

            var result = new Result
            {
                AttemptId = attemptId,
                TotalScore = totalScore,
                MaxScore = maxScore,
                Percentage = pct,
                IsPassed = totalScore >= attempt.Quiz.PassingMarks,
                GeneratedAt = DateTime.UtcNow
            };

            _db.Results.Add(result);
            await _db.SaveChangesAsync();

            return Ok(new ResultDTO
            {
                ResultId = result.ResultId,
                AttemptId = attemptId,
                TotalScore = totalScore,
                MaxScore = maxScore,
                Percentage = pct,
                IsPassed = result.IsPassed,
                QuizTitle = attempt.Quiz.Title,
                GeneratedAt = result.GeneratedAt
            });
        }

       [HttpGet]
public async Task<IActionResult> GetMyAttempts()
{
    try
    {
        int uid = GetUserId();
        var attempts = await _db.QuizAttempts
            .Where(a => a.UserId == uid)
            .Include(a => a.Quiz)
            .Include(a => a.Result)
            .OrderByDescending(a => a.StartedAt)
            .ToListAsync();
 
        var result = attempts.Select(a => new {
            attemptId = a.AttemptId,
            quizId = a.QuizId,
            quizTitle = a.Quiz != null ? a.Quiz.Title : "Quiz",
            startedAt = a.StartedAt,
            submittedAt = a.SubmittedAt,
            status = a.Status,
            result = a.Result == null ? null : new {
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
        return StatusCode(500, $"Error: {ex.Message}");
    }
}
 

    }
}