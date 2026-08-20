using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AiOnElemeRaporuFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "AiSorular",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AlterColumn<string>(
                name: "AiDurum",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AlterColumn<string>(
                name: "AiDegerlendirme",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AlterColumn<string>(
                name: "AiAdayCevaplari",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AddColumn<string>(
                name: "AiOnElemeRaporu",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "AiOnElemeUygunMu",
                schema: "public",
                table: "basvurular",
                type: "boolean",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AiOnElemeRaporu",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AiOnElemeUygunMu",
                schema: "public",
                table: "basvurular");

            migrationBuilder.AlterColumn<string>(
                name: "AiSorular",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AiDurum",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AiDegerlendirme",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AiAdayCevaplari",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);
        }
    }
}
