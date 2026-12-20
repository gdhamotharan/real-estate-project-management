using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ExperienceKind : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions");

            migrationBuilder.AddCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions",
                sql: " \"Kind\" IN ('skill', 'certification', 'experience', 'feature') ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions");

            migrationBuilder.AddCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions",
                sql: " \"Kind\" IN ('skill', 'certification', 'feature') ");
        }
    }
}
