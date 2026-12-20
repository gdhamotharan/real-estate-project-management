using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class LegalRegisters : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "legal_number");

            migrationBuilder.CreateTable(
                name: "legal_records",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    Kind = table.Column<string>(type: "text", nullable: false),
                    Type = table.Column<string>(type: "text", nullable: false),
                    Reference = table.Column<string>(type: "text", nullable: false),
                    Authority = table.Column<string>(type: "text", nullable: false),
                    Party = table.Column<string>(type: "text", nullable: false),
                    Amount = table.Column<decimal>(type: "numeric", nullable: true),
                    Date = table.Column<string>(type: "text", nullable: false),
                    DateTo = table.Column<string>(type: "text", nullable: false),
                    Finding = table.Column<string>(type: "text", nullable: false),
                    Notes = table.Column<string>(type: "text", nullable: false),
                    FileId = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    RecordedBy = table.Column<string>(type: "text", nullable: false),
                    RecordedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VerifiedBy = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_legal_records", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "legal_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RecordId = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_legal_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_legal_log_legal_records_RecordId",
                        column: x => x.RecordId,
                        principalTable: "legal_records",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_legal_log_PropertyId",
                table: "legal_log",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_legal_log_RecordId",
                table: "legal_log",
                column: "RecordId");

            migrationBuilder.CreateIndex(
                name: "IX_legal_records_PropertyId",
                table: "legal_records",
                column: "PropertyId");

            migrationBuilder.Sql("""
                CREATE TRIGGER legal_log_fixed BEFORE UPDATE OR DELETE ON legal_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('register history cannot be changed');
                CREATE TRIGGER legal_records_kept BEFORE DELETE ON legal_records
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a register entry is withdrawn, not deleted');
                CREATE TRIGGER legal_records_content_fixed BEFORE UPDATE ON legal_records
                    FOR EACH ROW WHEN ((OLD."PropertyId", OLD."Kind", OLD."Type", OLD."Finding", OLD."Date", OLD."DateTo", OLD."FileId")
                        IS DISTINCT FROM (NEW."PropertyId", NEW."Kind", NEW."Type", NEW."Finding", NEW."Date", NEW."DateTo", NEW."FileId"))
                    EXECUTE FUNCTION refuse_change('a register entry cannot be edited');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "legal_log");

            migrationBuilder.DropTable(
                name: "legal_records");

            migrationBuilder.DropSequence(
                name: "legal_number");
        }
    }
}
