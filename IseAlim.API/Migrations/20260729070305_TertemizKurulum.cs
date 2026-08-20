using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class TertemizKurulum : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_Basvurular",
                schema: "user_bilgiler",
                table: "Basvurular");

            migrationBuilder.EnsureSchema(
                name: "public");

            migrationBuilder.EnsureSchema(
                name: "backoffice");

            migrationBuilder.RenameTable(
                name: "Basvurular",
                schema: "user_bilgiler",
                newName: "basvurular",
                newSchema: "public");

            migrationBuilder.AddColumn<int>(
                name: "AdaylarId",
                schema: "public",
                table: "basvurular",
                type: "integer",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_basvurular",
                schema: "public",
                table: "basvurular",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "Adaylar",
                schema: "user_bilgiler",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AdSoyad = table.Column<string>(type: "text", nullable: false),
                    Telefon = table.Column<string>(type: "text", nullable: false),
                    Email = table.Column<string>(type: "text", nullable: false),
                    CvDosyaYolu = table.Column<string>(type: "text", nullable: false),
                    KayitTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Adaylar", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Ilanlar",
                schema: "backoffice",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Baslik = table.Column<string>(type: "text", nullable: false),
                    Departman = table.Column<string>(type: "text", nullable: false),
                    Lokasyon = table.Column<string>(type: "text", nullable: false),
                    KabulLimiti = table.Column<int>(type: "integer", nullable: false),
                    Aciklama = table.Column<string>(type: "text", nullable: false),
                    HtmlIcerik = table.Column<string>(type: "text", nullable: false),
                    ResimYolu = table.Column<string>(type: "text", nullable: false),
                    BaslangicTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    BitisTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Ilanlar", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Yoneticiler",
                schema: "backoffice",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    KullaniciAdi = table.Column<string>(type: "text", nullable: false),
                    SifreHash = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Yoneticiler", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_basvurular_AdaylarId",
                schema: "public",
                table: "basvurular",
                column: "AdaylarId");

            migrationBuilder.AddForeignKey(
                name: "FK_basvurular_Adaylar_AdaylarId",
                schema: "public",
                table: "basvurular",
                column: "AdaylarId",
                principalSchema: "user_bilgiler",
                principalTable: "Adaylar",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_basvurular_Adaylar_AdaylarId",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropTable(
                name: "Adaylar",
                schema: "user_bilgiler");

            migrationBuilder.DropTable(
                name: "Ilanlar",
                schema: "backoffice");

            migrationBuilder.DropTable(
                name: "Yoneticiler",
                schema: "backoffice");

            migrationBuilder.DropPrimaryKey(
                name: "PK_basvurular",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropIndex(
                name: "IX_basvurular_AdaylarId",
                schema: "public",
                table: "basvurular");

            migrationBuilder.DropColumn(
                name: "AdaylarId",
                schema: "public",
                table: "basvurular");

            migrationBuilder.RenameTable(
                name: "basvurular",
                schema: "public",
                newName: "Basvurular",
                newSchema: "user_bilgiler");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Basvurular",
                schema: "user_bilgiler",
                table: "Basvurular",
                column: "Id");
        }
    }
}
