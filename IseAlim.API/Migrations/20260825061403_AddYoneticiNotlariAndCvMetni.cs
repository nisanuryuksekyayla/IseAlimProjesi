using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace IseAlim.API.Migrations
{
    /// <inheritdoc />
    public partial class AddYoneticiNotlariAndCvMetni : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CvMetni",
                table: "AdayCvs",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "YoneticiNotlari",
                schema: "user_bilgiler",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AdayId = table.Column<int>(type: "integer", nullable: false),
                    AdminId = table.Column<int>(type: "integer", nullable: false),
                    AdminAdSoyad = table.Column<string>(type: "text", nullable: false),
                    NotMetni = table.Column<string>(type: "text", nullable: false),
                    OlusturmaTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_YoneticiNotlari", x => x.Id);
                    table.ForeignKey(
                        name: "FK_YoneticiNotlari_AdayKullanicilar_AdayId",
                        column: x => x.AdayId,
                        principalTable: "AdayKullanicilar",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_YoneticiNotlari_AdayId",
                schema: "user_bilgiler",
                table: "YoneticiNotlari",
                column: "AdayId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "YoneticiNotlari",
                schema: "user_bilgiler");

            migrationBuilder.DropColumn(
                name: "CvMetni",
                table: "AdayCvs");
        }
    }
}
