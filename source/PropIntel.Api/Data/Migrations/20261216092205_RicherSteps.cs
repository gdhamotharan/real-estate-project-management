using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class RicherSteps : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps");

            migrationBuilder.AddColumn<string>(
                name: "ApproverRole",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OutsideExpectedOn",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OutsideFiledOn",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OutsideOffice",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OutsideReference",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "project_step_checks",
                columns: table => new
                {
                    ProjectId = table.Column<string>(type: "text", nullable: false),
                    StepKey = table.Column<string>(type: "text", nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false),
                    Text = table.Column<string>(type: "text", nullable: false),
                    Required = table.Column<bool>(type: "boolean", nullable: false),
                    DoneBy = table.Column<string>(type: "text", nullable: false),
                    DoneOn = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_step_checks", x => new { x.ProjectId, x.StepKey, x.Position });
                    table.CheckConstraint("CK_project_step_checks_done", "(\"DoneOn\" = '' OR \"DoneOn\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"DoneBy\" = '') = (\"DoneOn\" = '')");
                    table.ForeignKey(
                        name: "FK_project_step_checks_project_steps_ProjectId_StepKey",
                        columns: x => new { x.ProjectId, x.StepKey },
                        principalTable: "project_steps",
                        principalColumns: new[] { "ProjectId", "Key" },
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_project_step_checks_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_outside",
                table: "project_steps",
                sql: "(\"OutsideFiledOn\" = '' OR \"OutsideFiledOn\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"OutsideExpectedOn\" = '' OR \"OutsideExpectedOn\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"Status\" <> 'Waiting outside' OR (\"OutsideOffice\" <> '' AND \"OutsideFiledOn\" <> ''))");

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps",
                sql: " \"Status\" IN ('Not started', 'In progress', 'Waiting outside', 'Submitted', 'Returned', 'Approved', 'On hold') ");

            migrationBuilder.CreateIndex(
                name: "IX_project_step_checks_TenantId",
                table: "project_step_checks",
                column: "TenantId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "project_step_checks");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_outside",
                table: "project_steps");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "ApproverRole",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "OutsideExpectedOn",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "OutsideFiledOn",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "OutsideOffice",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "OutsideReference",
                table: "project_steps");

            // The old status list has no "Waiting outside": such work goes back to "In progress". The owner of the table is held by its row-level security too.
            migrationBuilder.Sql("""
                ALTER TABLE project_steps NO FORCE ROW LEVEL SECURITY;
                UPDATE project_steps SET "Status" = 'In progress' WHERE "Status" = 'Waiting outside';
                ALTER TABLE project_steps FORCE ROW LEVEL SECURITY;
                """);

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps",
                sql: " \"Status\" IN ('Not started', 'In progress', 'Submitted', 'Returned', 'Approved', 'On hold') ");
        }
    }
}
