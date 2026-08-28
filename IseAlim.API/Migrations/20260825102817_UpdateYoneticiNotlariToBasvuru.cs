using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class UpdateYoneticiNotlariToBasvuru : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_YoneticiNotlari_AdayKullanicilar_AdayId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari");

            migrationBuilder.RenameColumn(
                name: "AdayId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                newName: "BasvuruId");

            migrationBuilder.RenameIndex(
                name: "IX_YoneticiNotlari_AdayId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                newName: "IX_YoneticiNotlari_BasvuruId");

            migrationBuilder.AddForeignKey(
                name: "FK_YoneticiNotlari_basvurular_BasvuruId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                column: "BasvuruId",
                principalSchema: "public",
                principalTable: "basvurular",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_YoneticiNotlari_basvurular_BasvuruId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari");

            migrationBuilder.RenameColumn(
                name: "BasvuruId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                newName: "AdayId");

            migrationBuilder.RenameIndex(
                name: "IX_YoneticiNotlari_BasvuruId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                newName: "IX_YoneticiNotlari_AdayId");

            migrationBuilder.AddForeignKey(
                name: "FK_YoneticiNotlari_AdayKullanicilar_AdayId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                column: "AdayId",
                principalTable: "AdayKullanicilar",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
