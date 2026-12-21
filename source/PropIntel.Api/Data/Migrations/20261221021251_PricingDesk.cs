using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PricingDesk : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "pricing_import_number");

            migrationBuilder.CreateSequence(
                name: "pricing_number");

            migrationBuilder.CreateTable(
                name: "pricing_imports",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    By = table.Column<string>(type: "text", nullable: false),
                    Source = table.Column<string>(type: "text", nullable: false),
                    Rows = table.Column<int>(type: "integer", nullable: false),
                    Summary = table.Column<string>(type: "jsonb", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_imports", x => x.Id);
                    table.ForeignKey(
                        name: "FK_pricing_imports_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pricing_requests",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Land = table.Column<string>(type: "text", nullable: false),
                    Location = table.Column<string>(type: "text", nullable: false),
                    Coordinates = table.Column<string>(type: "text", nullable: false),
                    ExtentAcres = table.Column<double>(type: "double precision", nullable: true),
                    ExtentText = table.Column<string>(type: "text", nullable: false),
                    RoadWidth = table.Column<string>(type: "text", nullable: false),
                    DealType = table.Column<string>(type: "text", nullable: false),
                    Product = table.Column<string>(type: "text", nullable: false),
                    Price = table.Column<double>(type: "double precision", nullable: true),
                    PriceText = table.Column<string>(type: "text", nullable: false),
                    LandHead = table.Column<string>(type: "text", nullable: false),
                    Evaluator = table.Column<string>(type: "text", nullable: false),
                    VisitStatus = table.Column<string>(type: "text", nullable: false),
                    Recommendation = table.Column<string>(type: "text", nullable: false),
                    ReceivedOn = table.Column<string>(type: "text", nullable: false),
                    RevertOn = table.Column<string>(type: "text", nullable: false),
                    QueryReplyOn = table.Column<string>(type: "text", nullable: false),
                    Comments = table.Column<string>(type: "text", nullable: false),
                    Source = table.Column<string>(type: "text", nullable: false),
                    Problems = table.Column<List<string>>(type: "text[]", nullable: false),
                    ImportKey = table.Column<string>(type: "text", nullable: false),
                    ImportSig = table.Column<string>(type: "text", nullable: false),
                    Raw = table.Column<string>(type: "jsonb", nullable: false),
                    ImportedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    EditedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_requests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_pricing_requests_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pricing_settings",
                columns: table => new
                {
                    Key = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false),
                    Data = table.Column<string>(type: "jsonb", nullable: false),
                    ChangedBy = table.Column<string>(type: "text", nullable: false),
                    ChangedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_settings", x => new { x.TenantId, x.Key });
                });

            migrationBuilder.CreateTable(
                name: "pricing_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RequestId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Detail = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pricing_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_pricing_log_pricing_requests_RequestId",
                        column: x => x.RequestId,
                        principalTable: "pricing_requests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_pricing_log_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_imports_TenantId",
                table: "pricing_imports",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_pricing_log_RequestId_Seq",
                table: "pricing_log",
                columns: new[] { "RequestId", "Seq" });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_log_TenantId",
                table: "pricing_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_pricing_requests_TenantId_Evaluator",
                table: "pricing_requests",
                columns: new[] { "TenantId", "Evaluator" });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_requests_TenantId_ImportKey",
                table: "pricing_requests",
                columns: new[] { "TenantId", "ImportKey" },
                unique: true,
                filter: "\"ImportKey\" <> ''");

            migrationBuilder.CreateIndex(
                name: "IX_pricing_requests_TenantId_LandHead",
                table: "pricing_requests",
                columns: new[] { "TenantId", "LandHead" });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_requests_TenantId_ReceivedOn",
                table: "pricing_requests",
                columns: new[] { "TenantId", "ReceivedOn" });

            // A pricing request and an import batch are kept; a request's history is never changed.
            migrationBuilder.Sql("""
                CREATE TRIGGER pricing_requests_kept BEFORE DELETE ON pricing_requests
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a pricing request is not deleted');
                CREATE TRIGGER pricing_imports_kept BEFORE DELETE ON pricing_imports
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('an import batch is kept');
                CREATE TRIGGER pricing_log_fixed BEFORE UPDATE OR DELETE ON pricing_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('pricing history is not changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "pricing_imports");

            migrationBuilder.DropTable(
                name: "pricing_log");

            migrationBuilder.DropTable(
                name: "pricing_settings");

            migrationBuilder.DropTable(
                name: "pricing_requests");

            migrationBuilder.DropSequence(
                name: "pricing_import_number");

            migrationBuilder.DropSequence(
                name: "pricing_number");
        }
    }
}
