using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PropertyParticulars : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items");

            migrationBuilder.AddColumn<string>(
                name: "Building",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Door",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Flat",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Location",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Plot",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Subdivision",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Relation",
                table: "extraction_items",
                type: "text",
                nullable: false,
                defaultValue: "mine");

            migrationBuilder.CreateTable(
                name: "property_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Field = table.Column<string>(type: "text", nullable: false),
                    Before = table.Column<string>(type: "text", nullable: false),
                    After = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_property_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_property_log_properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_property_log_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.AddCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items",
                sql: " \"Target\" IN ('title', 'legal', 'none') AND \"Relation\" IN ('mine', 'related', 'other') ");

            migrationBuilder.CreateIndex(
                name: "IX_property_log_PropertyId",
                table: "property_log",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_property_log_TenantId",
                table: "property_log",
                column: "TenantId");

            // Changes to a property are history: kept, never edited or deleted.
            migrationBuilder.Sql("""
                CREATE TRIGGER property_log_fixed BEFORE UPDATE OR DELETE ON property_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('property history cannot be changed');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS property_log_fixed ON property_log;");

            migrationBuilder.DropTable(
                name: "property_log");

            migrationBuilder.DropCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items");

            migrationBuilder.DropColumn(
                name: "Building",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Door",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Flat",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Location",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Plot",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Subdivision",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "Relation",
                table: "extraction_items");

            migrationBuilder.AddCheckConstraint(
                name: "CK_extraction_items_target",
                table: "extraction_items",
                sql: " \"Target\" IN ('title', 'legal', 'none') ");
        }
    }
}
