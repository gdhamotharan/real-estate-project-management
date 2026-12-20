using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class DocumentFiles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "file_number");

            migrationBuilder.CreateTable(
                name: "document_files",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: false),
                    FileName = table.Column<string>(type: "text", nullable: false),
                    ContentType = table.Column<string>(type: "text", nullable: false),
                    Size = table.Column<long>(type: "bigint", nullable: false),
                    Sha256 = table.Column<string>(type: "text", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    PreviousId = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false),
                    UploadedBy = table.Column<string>(type: "text", nullable: false),
                    UploadedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ReviewedBy = table.Column<string>(type: "text", nullable: false),
                    ReviewedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_document_files", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "file_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FileId = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_file_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_file_log_document_files_FileId",
                        column: x => x.FileId,
                        principalTable: "document_files",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_document_files_PropertyId",
                table: "document_files",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_document_files_Sha256",
                table: "document_files",
                column: "Sha256");

            migrationBuilder.CreateIndex(
                name: "IX_file_log_FileId",
                table: "file_log",
                column: "FileId");

            migrationBuilder.CreateIndex(
                name: "IX_file_log_PropertyId",
                table: "file_log",
                column: "PropertyId");

            migrationBuilder.Sql("""
                CREATE TRIGGER file_log_fixed BEFORE UPDATE OR DELETE ON file_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('document history cannot be changed');
                CREATE TRIGGER document_files_kept BEFORE DELETE ON document_files
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a document is withdrawn, not deleted');
                CREATE TRIGGER document_files_content_fixed BEFORE UPDATE ON document_files
                    FOR EACH ROW WHEN (OLD."Sha256" <> NEW."Sha256" OR OLD."Size" <> NEW."Size" OR OLD."PropertyId" <> NEW."PropertyId")
                    EXECUTE FUNCTION refuse_change('an uploaded document cannot be changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "file_log");

            migrationBuilder.DropTable(
                name: "document_files");

            migrationBuilder.DropSequence(
                name: "file_number");
        }
    }
}
