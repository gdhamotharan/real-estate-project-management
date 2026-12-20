using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PlotShares : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items");

            migrationBuilder.AddCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items",
                sql: " \"Target\" IN ('title', 'legal', 'none') AND \"Relation\" IN ('mine', 'related', 'share', 'other') ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items");

            // Another person's share of the plot was "other" before.
            migrationBuilder.Sql("""
                ALTER TABLE extraction_items NO FORCE ROW LEVEL SECURITY;
                UPDATE extraction_items SET "Relation" = 'other' WHERE "Relation" = 'share';
                ALTER TABLE extraction_items FORCE ROW LEVEL SECURITY;
                """);
            migrationBuilder.AddCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items",
                sql: " \"Target\" IN ('title', 'legal', 'none') AND \"Relation\" IN ('mine', 'related', 'other') ");
        }
    }
}
