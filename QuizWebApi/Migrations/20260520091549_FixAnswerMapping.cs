using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace QuizWebApi.Migrations
{
    /// <inheritdoc />
    public partial class FixAnswerMapping : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Questions");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Options");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Questions",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Options",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }
    }
}
