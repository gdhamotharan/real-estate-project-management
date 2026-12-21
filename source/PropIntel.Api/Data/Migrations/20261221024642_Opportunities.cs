using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Opportunities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "opportunity_number");

            migrationBuilder.AddColumn<string>(
                name: "OpportunityId",
                table: "pricing_requests",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "land_opportunities",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Village = table.Column<string>(type: "text", nullable: false),
                    Taluk = table.Column<string>(type: "text", nullable: false),
                    District = table.Column<string>(type: "text", nullable: false),
                    State = table.Column<string>(type: "text", nullable: false),
                    PinCode = table.Column<string>(type: "text", nullable: false),
                    Coordinates = table.Column<string>(type: "text", nullable: false),
                    ExtentAcres = table.Column<double>(type: "double precision", nullable: true),
                    RoadWidth = table.Column<string>(type: "text", nullable: false),
                    RoadAccess = table.Column<string>(type: "text", nullable: false),
                    LandClassification = table.Column<string>(type: "text", nullable: false),
                    DealType = table.Column<string>(type: "text", nullable: false),
                    Source = table.Column<string>(type: "text", nullable: false),
                    LandHead = table.Column<string>(type: "text", nullable: false),
                    Manager = table.Column<string>(type: "text", nullable: false),
                    Priority = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    ExpectedPrice = table.Column<double>(type: "double precision", nullable: true),
                    IdentifiedOn = table.Column<string>(type: "text", nullable: false),
                    Recommendation = table.Column<string>(type: "text", nullable: false),
                    Notes = table.Column<string>(type: "text", nullable: false),
                    ProjectId = table.Column<string>(type: "text", nullable: true),
                    MadeFrom = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_land_opportunities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_land_opportunities_projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_land_opportunities_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "opportunity_brokers",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OpportunityId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Firm = table.Column<string>(type: "text", nullable: false),
                    Contact = table.Column<string>(type: "text", nullable: false),
                    Terms = table.Column<string>(type: "text", nullable: false),
                    AddedBy = table.Column<string>(type: "text", nullable: false),
                    AddedOn = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_opportunity_brokers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_opportunity_brokers_land_opportunities_OpportunityId",
                        column: x => x.OpportunityId,
                        principalTable: "land_opportunities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_opportunity_brokers_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "opportunity_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OpportunityId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Detail = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_opportunity_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_opportunity_log_land_opportunities_OpportunityId",
                        column: x => x.OpportunityId,
                        principalTable: "land_opportunities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_opportunity_log_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_pricing_requests_OpportunityId",
                table: "pricing_requests",
                column: "OpportunityId");

            migrationBuilder.CreateIndex(
                name: "IX_land_opportunities_ProjectId",
                table: "land_opportunities",
                column: "ProjectId",
                unique: true,
                filter: "\"ProjectId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_land_opportunities_TenantId_Name",
                table: "land_opportunities",
                columns: new[] { "TenantId", "Name" });

            migrationBuilder.CreateIndex(
                name: "IX_land_opportunities_TenantId_Status",
                table: "land_opportunities",
                columns: new[] { "TenantId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_brokers_OpportunityId",
                table: "opportunity_brokers",
                column: "OpportunityId");

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_brokers_TenantId",
                table: "opportunity_brokers",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_log_OpportunityId_Seq",
                table: "opportunity_log",
                columns: new[] { "OpportunityId", "Seq" });

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_log_TenantId",
                table: "opportunity_log",
                column: "TenantId");

            migrationBuilder.AddForeignKey(
                name: "FK_pricing_requests_land_opportunities_OpportunityId",
                table: "pricing_requests",
                column: "OpportunityId",
                principalTable: "land_opportunities",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            // Every pricing request that exists becomes a land opportunity of its own, with its land details, and is linked to it.
            migrationBuilder.Sql("""
                INSERT INTO land_opportunities ("Id", "Name", "Village", "Taluk", "District", "State", "PinCode", "Coordinates", "ExtentAcres", "RoadWidth", "RoadAccess",
                    "LandClassification", "DealType", "Source", "LandHead", "Manager", "Priority", "Status", "ExpectedPrice", "IdentifiedOn", "Recommendation", "Notes",
                    "ProjectId", "MadeFrom", "CreatedAt", "CreatedBy", "TenantId")
                SELECT 'OPP-' || lpad(nextval('opportunity_number')::text, 5, '0'), r."Land", '', '', '', 'Karnataka', '', r."Coordinates", r."ExtentAcres", r."RoadWidth", '',
                    '', r."DealType", 'Land head', r."LandHead", '', 'Medium', 'Pricing', NULL, r."ReceivedOn", '', '',
                    NULL, r."Id", r."CreatedAt", r."CreatedBy", r."TenantId"
                FROM (SELECT * FROM pricing_requests WHERE "OpportunityId" IS NULL ORDER BY "Id") r;
                UPDATE pricing_requests p SET "OpportunityId" = o."Id" FROM land_opportunities o WHERE o."MadeFrom" = p."Id" AND p."OpportunityId" IS NULL;
                INSERT INTO opportunity_log ("OpportunityId", "At", "Actor", "Action", "Detail", "TenantId")
                SELECT o."Id", now(), 'PropIntel', 'Opportunity made from pricing request', o."MadeFrom", o."TenantId" FROM land_opportunities o WHERE o."MadeFrom" <> '';
                CREATE TRIGGER land_opportunities_kept BEFORE DELETE ON land_opportunities
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('an opportunity is not deleted');
                CREATE TRIGGER opportunity_log_fixed BEFORE UPDATE OR DELETE ON opportunity_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('opportunity history is not changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_pricing_requests_land_opportunities_OpportunityId",
                table: "pricing_requests");

            migrationBuilder.DropTable(
                name: "opportunity_brokers");

            migrationBuilder.DropTable(
                name: "opportunity_log");

            migrationBuilder.DropTable(
                name: "land_opportunities");

            migrationBuilder.DropIndex(
                name: "IX_pricing_requests_OpportunityId",
                table: "pricing_requests");

            migrationBuilder.DropColumn(
                name: "OpportunityId",
                table: "pricing_requests");

            migrationBuilder.DropSequence(
                name: "opportunity_number");
        }
    }
}
