using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Assessments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "assessment_number");

            migrationBuilder.CreateTable(
                name: "assessments",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    Kind = table.Column<string>(type: "text", nullable: false),
                    Data = table.Column<string>(type: "json", nullable: false),
                    FileId = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    RecordedBy = table.Column<string>(type: "text", nullable: false),
                    RecordedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VerifiedBy = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_assessments", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "assessment_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AssessmentId = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_assessment_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_assessment_log_assessments_AssessmentId",
                        column: x => x.AssessmentId,
                        principalTable: "assessments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_assessment_log_AssessmentId",
                table: "assessment_log",
                column: "AssessmentId");

            migrationBuilder.CreateIndex(
                name: "IX_assessment_log_PropertyId",
                table: "assessment_log",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_assessments_PropertyId",
                table: "assessments",
                column: "PropertyId");

            migrationBuilder.Sql("""
                CREATE TRIGGER assessment_log_fixed BEFORE UPDATE OR DELETE ON assessment_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('record history cannot be changed');
                CREATE TRIGGER assessments_kept BEFORE DELETE ON assessments
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a record is withdrawn, not deleted');
                CREATE TRIGGER assessments_content_fixed BEFORE UPDATE ON assessments
                    FOR EACH ROW WHEN ((OLD."PropertyId", OLD."Kind", OLD."Data"::text, OLD."FileId", OLD."RecordedBy")
                        IS DISTINCT FROM (NEW."PropertyId", NEW."Kind", NEW."Data"::text, NEW."FileId", NEW."RecordedBy"))
                    EXECUTE FUNCTION refuse_change('a record cannot be edited');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "assessment_log");

            migrationBuilder.DropTable(
                name: "assessments");

            migrationBuilder.DropSequence(
                name: "assessment_number");
        }
    }
}
