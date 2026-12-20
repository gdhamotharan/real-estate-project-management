using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class DocumentExtraction : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "extractions",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    FileId = table.Column<string>(type: "text", nullable: false),
                    Reader = table.Column<string>(type: "text", nullable: false),
                    ReaderVersion = table.Column<string>(type: "text", nullable: false),
                    Result = table.Column<string>(type: "json", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_extractions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_extractions_document_files_FileId",
                        column: x => x.FileId,
                        principalTable: "document_files",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_extractions_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "extraction_items",
                columns: table => new
                {
                    ExtractionId = table.Column<long>(type: "bigint", nullable: false),
                    N = table.Column<int>(type: "integer", nullable: false),
                    Target = table.Column<string>(type: "text", nullable: false),
                    Original = table.Column<string>(type: "json", nullable: false),
                    Corrected = table.Column<string>(type: "text", nullable: false),
                    Decision = table.Column<string>(type: "text", nullable: false),
                    RecordId = table.Column<string>(type: "text", nullable: false),
                    DecidedBy = table.Column<string>(type: "text", nullable: false),
                    DecidedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_extraction_items", x => new { x.ExtractionId, x.N });
                    table.CheckConstraint("CK_extraction_items_decision", " \"Decision\" IN ('', 'Accepted', 'Rejected') AND (\"Decision\" <> 'Accepted' OR \"RecordId\" <> '') ");
                    table.CheckConstraint("CK_extraction_items_target", " \"Target\" IN ('title', 'legal', 'none') ");
                    table.ForeignKey(
                        name: "FK_extraction_items_extractions_ExtractionId",
                        column: x => x.ExtractionId,
                        principalTable: "extractions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_extraction_items_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_extraction_items_TenantId",
                table: "extraction_items",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_extractions_FileId",
                table: "extractions",
                column: "FileId");

            migrationBuilder.CreateIndex(
                name: "IX_extractions_TenantId",
                table: "extractions",
                column: "TenantId");

            // What the reader proposed, and a decision once made, stay as they were; nothing here is deleted.
            migrationBuilder.Sql("""
                CREATE FUNCTION keep_extraction_item() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    IF OLD."Decision" <> '' OR NEW."Original"::text <> OLD."Original"::text OR NEW."Target" <> OLD."Target" THEN
                        RAISE EXCEPTION 'a decided or proposed entry cannot be changed';
                    END IF;
                    RETURN NEW;
                END $$;
                CREATE TRIGGER extraction_items_keep BEFORE UPDATE ON extraction_items FOR EACH ROW EXECUTE FUNCTION keep_extraction_item();
                CREATE TRIGGER extraction_items_no_delete BEFORE DELETE ON extraction_items FOR EACH ROW EXECUTE FUNCTION refuse_change('an entry read from a document cannot be deleted');
                CREATE TRIGGER extractions_no_change BEFORE UPDATE OR DELETE ON extractions FOR EACH ROW EXECUTE FUNCTION refuse_change('a reading of a document cannot be changed or deleted');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER IF EXISTS extractions_no_change ON extractions;
                DROP TRIGGER IF EXISTS extraction_items_no_delete ON extraction_items;
                DROP TRIGGER IF EXISTS extraction_items_keep ON extraction_items;
                DROP FUNCTION IF EXISTS keep_extraction_item();
                """);

            migrationBuilder.DropTable(
                name: "extraction_items");

            migrationBuilder.DropTable(
                name: "extractions");
        }
    }
}
