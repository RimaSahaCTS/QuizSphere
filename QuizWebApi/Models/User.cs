using System.ComponentModel.DataAnnotations.Schema;

namespace QuizWebApi.Models
{
    public class User
    {
        public int UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public int RoleId { get; set; } = 2;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public Role Role { get; set; } = null!;
        public ICollection<QuizAttempt> QuizAttempts { get; set; } = new List<QuizAttempt>();
        [NotMapped]
       public DateTime ? UpdatedAt{ get;  set; }
       public string? ProfilePicture { get; set; }

    }
}