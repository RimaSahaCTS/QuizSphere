namespace QuizWebApi.Models
{
    public class Category
    {
        public int CategoryId { get; set; }
        public int LevelId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public Level Level { get; set; } = null!;
        public ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();
    }
}