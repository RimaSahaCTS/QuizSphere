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
    public class QuestionsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public QuestionsController(AppDbContext db) { _db = db; }
        [HttpGet("byquiz/{quizId}")]
        [Authorize]
        public async Task<IActionResult> GetByQuiz(int quizId)
        {
            var questions = await _db.Questions
                .Where(q => q.QuizId == quizId)
                //.OrderBy(q => q.SortOrder)
                .Include(q => q.Options) // ✅ IMPORTANT
                .Select(q => new QuestionDTO
                {
                    QuestionId = q.QuestionId,
                    QuestionText = q.QuestionText,
                    Marks = q.Marks,
                    //SortOrder = q.SortOrder,
                    Options = q.Options.Select(o => new OptionDTO
                    {
                        OptionId = o.OptionId,
                        OptionText = o.OptionText,
                        IsCorrect = false // ✅ hide correct answer
                    }).ToList()
                })
                .ToListAsync();

            if (!questions.Any())
            {
                return NotFound("No questions found for this quiz");
            }

            return Ok(questions);
        }
        
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var questions = await _db.Questions
                .Include(q => q.Options)
                .Select(q => new QuestionDTO
                {
                    QuestionId = q.QuestionId,
                    QuestionText = q.QuestionText,
                    Marks = q.Marks,
                    Options = q.Options.Select(o => new OptionDTO
                    {
                        OptionId = o.OptionId,
                        OptionText = o.OptionText,
                        IsCorrect = o.IsCorrect
                    }).ToList()
                }).ToListAsync();
            return Ok(questions);
        }
 
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateQuestionDTO dto)
        {
            var question = new Question
            {
                QuizId = dto.QuizId,
                QuestionText = dto.QuestionText,
                Marks = dto.Marks,
                //SortOrder = dto.SortOrder,
                Options = dto.Options.Select(o => new Option
                {
                    OptionText = o.OptionText,
                    IsCorrect = o.IsCorrect
                }).ToList()
            };
            _db.Questions.Add(question);
            await _db.SaveChangesAsync();
            return Ok(question);
        }
 
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var q = await _db.Questions.FindAsync(id);
            if (q == null) return NotFound();
            _db.Questions.Remove(q);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Deleted" });
        }
    }
}