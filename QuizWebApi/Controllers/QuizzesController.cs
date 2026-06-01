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
    public class QuizzesController : ControllerBase
    {
        private readonly AppDbContext _db;
        public QuizzesController(AppDbContext db) { _db = db; }
 
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var quizzes = await _db.Quizzes
                .Where(q => q.IsActive)
                .Include(q => q.Category)
                .Select(q => new QuizDTO
                {
                    QuizId = q.QuizId,
                    Title = q.Title,
                    Description = q.Description,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    TotalMarks = q.TotalMarks,
                    PassingMarks = q.PassingMarks,
                    CategoryId = q.CategoryId,
                    CategoryName = q.Category.CategoryName
                }).ToListAsync();
            return Ok(quizzes);
        }
 
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var quiz = await _db.Quizzes
                .Include(q => q.Category)
                .FirstOrDefaultAsync(q => q.QuizId == id);
            if (quiz == null) return NotFound();
            return Ok(quiz);
        }
 
        [HttpGet("bycategory/{categoryId}")]
        public async Task<IActionResult> GetByCategory(int categoryId)
        {
            var quizzes = await _db.Quizzes
                .Where(q => q.CategoryId == categoryId && q.IsActive)
                .Include(q => q.Category)
                .Select(q => new QuizDTO
                {
                    QuizId = q.QuizId,
                    Title = q.Title,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    TotalMarks = q.TotalMarks,
                    PassingMarks = q.PassingMarks,
                    CategoryId = q.CategoryId,
                    CategoryName = q.Category.CategoryName
                }).ToListAsync();
            return Ok(quizzes);
        }
 
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateQuizDTO dto)
        {
            var userId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var quiz = new Quiz
            {
                Title = dto.Title,
                Description = dto.Description,
                CategoryId = dto.CategoryId,
                TimeLimitMinutes = dto.TimeLimitMinutes,
                TotalMarks = dto.TotalMarks,
                PassingMarks = dto.PassingMarks,
                CreatedByUserId = userId
            };
            _db.Quizzes.Add(quiz);
            await _db.SaveChangesAsync();
            return Ok(quiz);
        }
 
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, CreateQuizDTO dto)
        {
            var quiz = await _db.Quizzes.FindAsync(id);
            if (quiz == null) return NotFound();
            quiz.Title = dto.Title;
            quiz.Description = dto.Description;
            quiz.CategoryId = dto.CategoryId;
            quiz.TimeLimitMinutes = dto.TimeLimitMinutes;
            quiz.TotalMarks = dto.TotalMarks;
            quiz.PassingMarks = dto.PassingMarks;
            await _db.SaveChangesAsync();
            return Ok(quiz);
        }
 
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var quiz = await _db.Quizzes.FindAsync(id);
            if (quiz == null) return NotFound();
            _db.Quizzes.Remove(quiz);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Deleted" });
        }
    }
}