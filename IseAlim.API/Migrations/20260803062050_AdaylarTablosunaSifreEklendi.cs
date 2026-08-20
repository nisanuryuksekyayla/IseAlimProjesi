using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AdaylarTablosunaSifreEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Sifre",
                schema: "user_bilgiler",
                table: "Adaylar",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Sifre",
                schema: "user_bilgiler",
                table: "Adaylar");
        }
    }
}
