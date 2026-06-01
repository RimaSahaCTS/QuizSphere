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
    public class CategoriesController : ControllerBase
    {
        private readonly AppDbContext _db;
        public CategoriesController(AppDbContext db) { _db = db; }
 
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var cats = await _db.Categories
                .Include(c => c.Level)
                .Select(c => new CategoryDTO
                {
                    CategoryId = c.CategoryId,
                    CategoryName = c.CategoryName,
                    Description = c.Description,
                    LevelId = c.LevelId,
                    LevelName = c.Level.LevelName
                }).ToListAsync();
            return Ok(cats);
        }
 
        [HttpGet("bylevel/{levelId}")]
        public async Task<IActionResult> GetByLevel(int levelId)
        {
            var cats = await _db.Categories
                .Where(c => c.LevelId == levelId && c.IsActive)
                .Include(c => c.Level)
                .Select(c => new CategoryDTO
                {
                    CategoryId = c.CategoryId,
                    CategoryName = c.CategoryName,
                    LevelId = c.LevelId,
                    LevelName = c.Level.LevelName
                }).ToListAsync();
            return Ok(cats);
        }
 
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateCategoryDTO dto)
        {
            var cat = new Category
            {
                CategoryName = dto.CategoryName,
                Description = dto.Description,
                LevelId = dto.LevelId
            };
            _db.Categories.Add(cat);
            await _db.SaveChangesAsync();
            return Ok(cat);
        }
 
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, CreateCategoryDTO dto)
        {
            var cat = await _db.Categories.FindAsync(id);
            if (cat == null) return NotFound();
            cat.CategoryName = dto.CategoryName;
            cat.Description = dto.Description;
            cat.LevelId = dto.LevelId;
            await _db.SaveChangesAsync();
            return Ok(cat);
        }
 
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var cat = await _db.Categories.FindAsync(id);
            if (cat == null) return NotFound();
            _db.Categories.Remove(cat);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Deleted" });
        }
    }
}