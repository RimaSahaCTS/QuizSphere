namespace QuizWebApi.Models
{
    public class Quiz
    {
        public int QuizId { get; set; }
        public int CategoryId { get; set; }
        public int CreatedByUserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int TimeLimitMinutes { get; set; } = 10;
        public int TotalMarks { get; set; } = 0;
        public int PassingMarks { get; set; } = 0;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public Category Category { get; set; } = null!;
        public User CreatedBy { get; set; } = null!;
        public ICollection<Question> Questions { get; set; } = new List<Question>();
        public ICollection<QuizAttempt> QuizAttempts { get; set; } = new List<QuizAttempt>();
    }
}