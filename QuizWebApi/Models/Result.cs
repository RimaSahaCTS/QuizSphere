using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuizWebApi.Models
{
    public class Result
    {
        [Key]
        public int ResultId { get; set; }

        [ForeignKey(nameof(QuizAttempt))]
        public int AttemptId { get; set; }

        public int TotalScore { get; set; } = 0;
        public int MaxScore { get; set; } = 0;
        public decimal Percentage { get; set; } = 0;
        public bool IsPassed { get; set; } = false;
        public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;

        public QuizAttempt QuizAttempt { get; set; } = null!;
    }
}
