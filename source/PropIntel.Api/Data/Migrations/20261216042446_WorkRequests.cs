using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class WorkRequests : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // It held sample rows only: nothing in the application ever added one. The work list is now the steps of the projects.
            migrationBuilder.DropTable(
                name: "tasks");

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "verification_requests",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ProjectType",
                table: "services",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "service_requests",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "RequestId",
                table: "projects",
                type: "text",
                nullable: false,
                defaultValue: "");

            // The type of project that each service starts; an administrator can change it. The owner of the table is held by
            // its row-level security too, so that is lifted for this statement.
            migrationBuilder.Sql("""
                ALTER TABLE services NO FORCE ROW LEVEL SECURITY;
                UPDATE services SET "ProjectType" = CASE
                    WHEN "Name" ILIKE '%mortgage%' THEN 'loan'
                    WHEN "Name" ILIKE '%valuation%' THEN 'valuation'
                    WHEN "Category" = 'Patta' THEN 'patta'
                    WHEN "Name" IN ('Legal due diligence', 'Encumbrance review', 'Legal Due Diligence Report', 'Comprehensive Property Report') THEN 'due-diligence'
                    ELSE 'general' END;
                ALTER TABLE services FORCE ROW LEVEL SECURITY;
                """);

            migrationBuilder.CreateIndex(
                name: "IX_projects_RequestId",
                table: "projects",
                column: "RequestId",
                unique: true,
                filter: "\"RequestId\" <> ''");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_projects_RequestId",
                table: "projects");

            migrationBuilder.DropColumn(
                name: "Note",
                table: "verification_requests");

            migrationBuilder.DropColumn(
                name: "ProjectType",
                table: "services");

            migrationBuilder.DropColumn(
                name: "Note",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "RequestId",
                table: "projects");

            migrationBuilder.CreateTable(
                name: "tasks",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    Assignee = table.Column<string>(type: "text", nullable: false),
                    DueOn = table.Column<string>(type: "text", nullable: false),
                    Priority = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false),
                    Title = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tasks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tasks_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_tasks_TenantId",
                table: "tasks",
                column: "TenantId");
        }
    }
}
