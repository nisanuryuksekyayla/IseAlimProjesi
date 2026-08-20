using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAiMulakatFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AiAdayCevaplari",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AiDurum",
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
                name: "AiAdayCevaplari",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AiDurum",
                schema: "public",
                table: "basvurular");
        }
    }
}
