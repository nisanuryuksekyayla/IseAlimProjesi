using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAiFieldsToBasvurular : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AiDegerlendirme",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "AiPuan",
                schema: "public",
                table: "basvurular",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AiSorular",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AiDegerlendirme",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AiPuan",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AiSorular",
                schema: "public",
                table: "basvurular");
        }
    }
}
