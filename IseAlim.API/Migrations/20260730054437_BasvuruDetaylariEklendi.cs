using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class BasvuruDetaylariEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AdSoyad",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CvYolu",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Telefon",
                schema: "public",
                table: "basvurular",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_basvurular_IlanId",
                schema: "public",
                table: "basvurular",
                column: "IlanId");

            migrationBuilder.AddForeignKey(
                name: "FK_basvurular_Ilanlar_IlanId",
                schema: "public",
                table: "basvurular",
                column: "IlanId",
                principalSchema: "backoffice",
                principalTable: "Ilanlar",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_basvurular_Ilanlar_IlanId",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropIndex(
                name: "IX_basvurular_IlanId",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AdSoyad",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "CvYolu",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "Telefon",
                schema: "public",
                table: "basvurular");
        }
    }
}
