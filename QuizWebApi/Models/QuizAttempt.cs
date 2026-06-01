using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace QuizWebApi.Models
{
    public class QuizAttempt
    {
        [Key]
        public int AttemptId { get; set; }

        [ForeignKey(nameof(User))]
        public int UserId { get; set; }

        [ForeignKey(nameof(Quiz))]
        public int QuizId { get; set; }

        public DateTime StartedAt { get; set; } = DateTime.UtcNow;

        public DateTime? SubmittedAt { get; set; }

        public string Status { get; set; } = "in-progress";

        public User User { get; set; } = null!;

        public Quiz Quiz { get; set; } = null!;

        public Result? Result { get; set; }

        public ICollection<Answer> Answers { get; set; } = new List<Answer>();
    }
}
