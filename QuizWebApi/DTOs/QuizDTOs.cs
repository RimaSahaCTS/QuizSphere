namespace QuizWebApi.DTOs
{
    public class LevelDTO
    {
        public int LevelId { get; set; }
        public string LevelName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
    }
 
    public class CreateLevelDTO
    {
        public string LevelName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
    }
 
    public class CategoryDTO
    {
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int LevelId { get; set; }
        public string LevelName { get; set; } = string.Empty;
    }
 
    public class CreateCategoryDTO
    {
        public string CategoryName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int LevelId { get; set; }
    }
 
    public class QuizDTO
    {
        public int QuizId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int TimeLimitMinutes { get; set; }
        public int TotalMarks { get; set; }
        public int PassingMarks { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
    }
 
    public class CreateQuizDTO
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int CategoryId { get; set; }
        public int TimeLimitMinutes { get; set; } = 10;
        public int TotalMarks { get; set; }
        public int PassingMarks { get; set; }
    }
 
    public class OptionDTO
    {
        public int OptionId { get; set; }
        public string OptionText { get; set; } = string.Empty;
        public bool IsCorrect { get; set; }
    }
 
    public class CreateOptionDTO
    {
        public string OptionText { get; set; } = string.Empty;
        public bool IsCorrect { get; set; }
    }
 
    public class QuestionDTO
    {
        public int QuestionId { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public int Marks { get; set; }
        public int SortOrder { get; set; }
        public List<OptionDTO> Options { get; set; } = new();
    }
 
    public class CreateQuestionDTO
    {
        public int QuizId { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public int Marks { get; set; } = 1;
       // public int SortOrder { get; set; } = 0;
        public List<CreateOptionDTO> Options { get; set; } = new();
    }
 
    public class StartAttemptDTO
    {
        public int QuizId { get; set; }
    }
 
    public class SubmitAnswerDTO
    {
        public int QuestionId { get; set; }
        public int SelectedOptionId { get; set; }
    }
 
    public class ResultDTO
    {
        public int ResultId { get; set; }
        public int AttemptId { get; set; }
        public int TotalScore { get; set; }
        public int MaxScore { get; set; }
        public decimal Percentage { get; set; }
        public bool IsPassed { get; set; }
        public string QuizTitle { get; set; } = string.Empty;
        public DateTime GeneratedAt { get; set; }
    }
}