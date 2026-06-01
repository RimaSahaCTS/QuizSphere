using System.ComponentModel.DataAnnotations.Schema;

namespace QuizWebApi.Models
{
    public class Answer
    {
        public int AnswerId { get; set; }

        public int AttemptId { get; set; }
        public int QuestionId { get; set; }
        public int SelectedOptionId { get; set; }

        public bool IsCorrect { get; set; } = false;
        public int MarksAwarded { get; set; } = 0;

        // ✅ Proper FK mapping
        [ForeignKey("AttemptId")]
        public QuizAttempt QuizAttempt { get; set; } = null!;

        [ForeignKey("QuestionId")]
        public Question Question { get; set; } = null!;

        [ForeignKey("SelectedOptionId")]
        public Option SelectedOption { get; set; } = null!;
    }
}