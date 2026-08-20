using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AddEgitimBilgileri : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Bolum",
                schema: "user_bilgiler",
                table: "Adaylar",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Universite",
                schema: "user_bilgiler",
                table: "Adaylar",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Bolum",
                schema: "user_bilgiler",
                table: "Adaylar");

            migrationBuilder.DropColumn(
                name: "Universite",
                schema: "user_bilgiler",
                table: "Adaylar");
        }
    }
}
