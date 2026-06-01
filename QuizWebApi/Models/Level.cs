namespace QuizWebApi.Models
{
    public class Level
    {
        public int LevelId { get; set; }
        public string LevelName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; } = 0;
        public ICollection<Category> Categories { get; set; } = new List<Category>();
    }
}
 