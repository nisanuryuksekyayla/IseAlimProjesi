using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class ExpandIlanlarModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SicilNo",
                schema: "backoffice",
                table: "Yoneticiler",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Ayricaliklar",
                schema: "backoffice",
                table: "Ilanlar",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CalismaTuru",
                schema: "backoffice",
                table: "Ilanlar",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "DeneyimSeviyesi",
                schema: "backoffice",
                table: "Ilanlar",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Gereksinimler",
                schema: "backoffice",
                table: "Ilanlar",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Sorumluluklar",
                schema: "backoffice",
                table: "Ilanlar",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SicilNo",
                schema: "backoffice",
                table: "Yoneticiler");

            migrationBuilder.DropColumn(
                name: "Ayricaliklar",
                schema: "backoffice",
                table: "Ilanlar");

            migrationBuilder.DropColumn(
                name: "CalismaTuru",
                schema: "backoffice",
                table: "Ilanlar");

            migrationBuilder.DropColumn(
                name: "DeneyimSeviyesi",
                schema: "backoffice",
                table: "Ilanlar");

            migrationBuilder.DropColumn(
                name: "Gereksinimler",
                schema: "backoffice",
                table: "Ilanlar");

            migrationBuilder.DropColumn(
                name: "Sorumluluklar",
                schema: "backoffice",
                table: "Ilanlar");
        }
    }
}
