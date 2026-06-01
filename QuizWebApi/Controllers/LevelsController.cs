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
    public class LevelsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public LevelsController(AppDbContext db) { _db = db; }
 
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var levels = await _db.Levels
                .OrderBy(l => l.SortOrder)
                .Select(l => new LevelDTO
                {
                    LevelId = l.LevelId,
                    LevelName = l.LevelName,
                    Description = l.Description,
                    SortOrder = l.SortOrder
                }).ToListAsync();
            return Ok(levels);
        }
 
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateLevelDTO dto)
        {
            var level = new Level
            {
                LevelName = dto.LevelName,
                Description = dto.Description,
                SortOrder = dto.SortOrder
            };
            _db.Levels.Add(level);
            await _db.SaveChangesAsync();
            return Ok(level);
        }
 
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, CreateLevelDTO dto)
        {
            var level = await _db.Levels.FindAsync(id);
            if (level == null) return NotFound();
            level.LevelName = dto.LevelName;
            level.Description = dto.Description;
            level.SortOrder = dto.SortOrder;
            await _db.SaveChangesAsync();
            return Ok(level);
        }
 
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var level = await _db.Levels.FindAsync(id);
            if (level == null) return NotFound();
            _db.Levels.Remove(level);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Deleted" });
        }
    }
}