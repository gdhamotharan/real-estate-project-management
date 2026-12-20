using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class TimeRules : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Dated",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "Days",
                table: "project_steps",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "holidays",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Day = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_holidays", x => x.Id);
                    table.CheckConstraint("CK_holidays_day", "(\"Day\" = '' OR \"Day\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND \"Day\" <> '' ");
                    table.ForeignKey(
                        name: "FK_holidays_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_days",
                table: "project_steps",
                sql: " \"Days\" BETWEEN 0 AND 250 AND \"Dated\" IN ('', 'auto', 'person', 'clash') ");

            migrationBuilder.CreateIndex(
                name: "IX_holidays_TenantId_Day",
                table: "holidays",
                columns: new[] { "TenantId", "Day" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "holidays");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_days",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "Dated",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "Days",
                table: "project_steps");
        }
    }
}
