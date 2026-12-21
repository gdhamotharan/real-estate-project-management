using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class LandRegister : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "land_owner_number");

            migrationBuilder.CreateSequence(
                name: "land_parcel_number");

            migrationBuilder.CreateTable(
                name: "land_owners",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Relation = table.Column<string>(type: "text", nullable: false),
                    Contact = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_land_owners", x => x.Id);
                    table.ForeignKey(
                        name: "FK_land_owners_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "land_parcels",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    OpportunityId = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Village = table.Column<string>(type: "text", nullable: false),
                    Hobli = table.Column<string>(type: "text", nullable: false),
                    Taluk = table.Column<string>(type: "text", nullable: false),
                    District = table.Column<string>(type: "text", nullable: false),
                    Claimed = table.Column<double>(type: "double precision", nullable: false),
                    Kharab = table.Column<double>(type: "double precision", nullable: false),
                    Coordinates = table.Column<string>(type: "text", nullable: false),
                    Boundary = table.Column<string>(type: "jsonb", nullable: false),
                    Adjoins = table.Column<List<string>>(type: "text[]", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    Note = table.Column<string>(type: "text", nullable: false),
                    PlanProjectId = table.Column<string>(type: "text", nullable: true),
                    PlanParcelId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_land_parcels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_land_parcels_land_opportunities_OpportunityId",
                        column: x => x.OpportunityId,
                        principalTable: "land_opportunities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_land_parcels_projects_PlanProjectId",
                        column: x => x.PlanProjectId,
                        principalTable: "projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_land_parcels_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "land_settings",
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
                    table.PrimaryKey("PK_land_settings", x => new { x.TenantId, x.Key });
                });

            migrationBuilder.CreateTable(
                name: "land_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParcelId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Detail = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_land_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_land_log_land_parcels_ParcelId",
                        column: x => x.ParcelId,
                        principalTable: "land_parcels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_land_log_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "opportunity_parcels",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OpportunityId = table.Column<string>(type: "text", nullable: false),
                    ParcelId = table.Column<string>(type: "text", nullable: false),
                    From = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    To = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_opportunity_parcels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_opportunity_parcels_land_opportunities_OpportunityId",
                        column: x => x.OpportunityId,
                        principalTable: "land_opportunities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_opportunity_parcels_land_parcels_ParcelId",
                        column: x => x.ParcelId,
                        principalTable: "land_parcels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_opportunity_parcels_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "survey_numbers",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    ParcelId = table.Column<string>(type: "text", nullable: false),
                    Number = table.Column<string>(type: "text", nullable: false),
                    Subdivision = table.Column<string>(type: "text", nullable: false),
                    Village = table.Column<string>(type: "text", nullable: false),
                    Extent = table.Column<double>(type: "double precision", nullable: false),
                    Kharab = table.Column<double>(type: "double precision", nullable: false),
                    Legal = table.Column<string>(type: "text", nullable: false),
                    Note = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_survey_numbers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_survey_numbers_land_parcels_ParcelId",
                        column: x => x.ParcelId,
                        principalTable: "land_parcels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_survey_numbers_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "owner_shares",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParcelId = table.Column<string>(type: "text", nullable: false),
                    SurveyNumberId = table.Column<string>(type: "text", nullable: true),
                    OwnerId = table.Column<string>(type: "text", nullable: false),
                    Share = table.Column<string>(type: "text", nullable: false),
                    Extent = table.Column<double>(type: "double precision", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_owner_shares", x => x.Id);
                    table.ForeignKey(
                        name: "FK_owner_shares_land_owners_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "land_owners",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_owner_shares_land_parcels_ParcelId",
                        column: x => x.ParcelId,
                        principalTable: "land_parcels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_owner_shares_survey_numbers_SurveyNumberId",
                        column: x => x.SurveyNumberId,
                        principalTable: "survey_numbers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_owner_shares_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_land_log_ParcelId_Seq",
                table: "land_log",
                columns: new[] { "ParcelId", "Seq" });

            migrationBuilder.CreateIndex(
                name: "IX_land_log_TenantId",
                table: "land_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_land_owners_TenantId_Name",
                table: "land_owners",
                columns: new[] { "TenantId", "Name" });

            migrationBuilder.CreateIndex(
                name: "IX_land_parcels_OpportunityId",
                table: "land_parcels",
                column: "OpportunityId");

            migrationBuilder.CreateIndex(
                name: "IX_land_parcels_PlanProjectId_PlanParcelId",
                table: "land_parcels",
                columns: new[] { "PlanProjectId", "PlanParcelId" });

            migrationBuilder.CreateIndex(
                name: "IX_land_parcels_TenantId",
                table: "land_parcels",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_parcels_OpportunityId",
                table: "opportunity_parcels",
                column: "OpportunityId");

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_parcels_ParcelId",
                table: "opportunity_parcels",
                column: "ParcelId",
                unique: true,
                filter: "\"To\" IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_opportunity_parcels_TenantId",
                table: "opportunity_parcels",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_owner_shares_OwnerId",
                table: "owner_shares",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_owner_shares_ParcelId_SurveyNumberId_OwnerId",
                table: "owner_shares",
                columns: new[] { "ParcelId", "SurveyNumberId", "OwnerId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_owner_shares_SurveyNumberId",
                table: "owner_shares",
                column: "SurveyNumberId");

            migrationBuilder.CreateIndex(
                name: "IX_owner_shares_TenantId",
                table: "owner_shares",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_survey_numbers_ParcelId",
                table: "survey_numbers",
                column: "ParcelId");

            migrationBuilder.CreateIndex(
                name: "IX_survey_numbers_TenantId_Village_Number_Subdivision",
                table: "survey_numbers",
                columns: new[] { "TenantId", "Village", "Number", "Subdivision" });

            // Register parcels are never deleted; their history is never changed.
            migrationBuilder.Sql("""
                CREATE TRIGGER land_parcels_kept BEFORE DELETE ON land_parcels
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a parcel is not deleted');
                CREATE TRIGGER land_log_fixed BEFORE UPDATE OR DELETE ON land_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('parcel history is not changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "land_log");

            migrationBuilder.DropTable(
                name: "land_settings");

            migrationBuilder.DropTable(
                name: "opportunity_parcels");

            migrationBuilder.DropTable(
                name: "owner_shares");

            migrationBuilder.DropTable(
                name: "land_owners");

            migrationBuilder.DropTable(
                name: "survey_numbers");

            migrationBuilder.DropTable(
                name: "land_parcels");

            migrationBuilder.DropSequence(
                name: "land_owner_number");

            migrationBuilder.DropSequence(
                name: "land_parcel_number");
        }
    }
}
