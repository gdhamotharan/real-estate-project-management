using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Catalogue : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_project_step_roles_role",
                table: "project_step_roles");

            migrationBuilder.CreateTable(
                name: "catalogue",
                columns: table => new
                {
                    Kind = table.Column<string>(type: "text", nullable: false),
                    Code = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false),
                    Data = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_catalogue", x => new { x.TenantId, x.Kind, x.Code });
                    table.CheckConstraint("CK_catalogue_kind", " \"Kind\" IN ('role', 'task') AND \"Code\" <> '' ");
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_step_roles_role",
                table: "project_step_roles",
                sql: " \"Role\" <> '' AND \"Role\" <> 'Project manager' ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "catalogue");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_step_roles_role",
                table: "project_step_roles");

            // Steps keep only the pre-defined roles again: a role of the organization's own is taken off its steps.
            migrationBuilder.Sql("""
                ALTER TABLE project_step_roles NO FORCE ROW LEVEL SECURITY;
                DELETE FROM project_step_roles WHERE "Role" NOT IN ('Owner', 'Field worker', 'Advocate', 'Surveyor', 'Property valuer', 'Bank valuer', 'Other worker');
                ALTER TABLE project_step_roles FORCE ROW LEVEL SECURITY;
                """);
            migrationBuilder.AddCheckConstraint(
                name: "CK_project_step_roles_role",
                table: "project_step_roles",
                sql: " \"Role\" IN ('Owner', 'Field worker', 'Advocate', 'Surveyor', 'Property valuer', 'Bank valuer', 'Other worker') ");
        }
    }
}
