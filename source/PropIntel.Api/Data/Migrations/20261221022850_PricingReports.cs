using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PricingReports : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Report",
                table: "pricing_requests",
                type: "jsonb",
                nullable: false,
                // An empty string is not valid JSON: existing requests start with an empty report.
                defaultValue: "{}");

            migrationBuilder.CreateTable(
                name: "pricing_photos",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    RequestId = table.Column<string>(type: "text", nullable: false),
                    Label = table.Column<string>(type: "text", nullable: false),
                    ContentType = table.Column<string>(type: "text", nullable: false),
                    Size = table.Column<long>(type: "bigint", nullable: false),
                    Sha256 = table.Column<string>(type: "text", nullable: false),
                    By = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_photos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_pricing_photos_pricing_requests_RequestId",
                        column: x => x.RequestId,
                        principalTable: "pricing_requests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_pricing_photos_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pricing_reports",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RequestId = table.Column<string>(type: "text", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    By = table.Column<string>(type: "text", nullable: false),
                    Data = table.Column<string>(type: "jsonb", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_reports", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_pricing_reports_pricing_requests_RequestId",
                        column: x => x.RequestId,
                        principalTable: "pricing_requests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_pricing_reports_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_photos_RequestId_Sha256",
                table: "pricing_photos",
                columns: new[] { "RequestId", "Sha256" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_pricing_photos_TenantId",
                table: "pricing_photos",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_pricing_reports_RequestId_Version",
                table: "pricing_reports",
                columns: new[] { "RequestId", "Version" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_pricing_reports_TenantId",
                table: "pricing_reports",
                column: "TenantId");

            // A site photo is kept as sent; an issued report is never changed.
            migrationBuilder.Sql("""
                CREATE TRIGGER pricing_photos_kept BEFORE UPDATE OR DELETE ON pricing_photos
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a site photo is kept as sent');
                CREATE TRIGGER pricing_reports_fixed BEFORE UPDATE OR DELETE ON pricing_reports
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('an issued report is not changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "pricing_photos");

            migrationBuilder.DropTable(
                name: "pricing_reports");

            migrationBuilder.DropColumn(
                name: "Report",
                table: "pricing_requests");
        }
    }
}
