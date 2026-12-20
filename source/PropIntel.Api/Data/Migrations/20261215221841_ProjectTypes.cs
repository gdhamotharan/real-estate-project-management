using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ProjectTypes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Type",
                table: "projects",
                type: "text",
                nullable: false,
                defaultValue: "general");

            migrationBuilder.AddColumn<string>(
                name: "PropertyId",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Type",
                table: "projects");

            migrationBuilder.DropColumn(
                name: "PropertyId",
                table: "project_steps");
        }
    }
}
