using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PattaAndPartners : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "partner_number",
                startValue: 127L);

            migrationBuilder.CreateSequence(
                name: "patta_number");

            migrationBuilder.CreateTable(
                name: "pattas",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    District = table.Column<string>(type: "text", nullable: false),
                    Taluk = table.Column<string>(type: "text", nullable: false),
                    Village = table.Column<string>(type: "text", nullable: false),
                    PattaNo = table.Column<string>(type: "text", nullable: false),
                    Reference = table.Column<string>(type: "text", nullable: false),
                    SignedBy = table.Column<string>(type: "text", nullable: false),
                    SignedOn = table.Column<string>(type: "text", nullable: false),
                    Unit = table.Column<string>(type: "text", nullable: false),
                    Source = table.Column<string>(type: "text", nullable: false),
                    Owners = table.Column<string>(type: "json", nullable: false),
                    Lines = table.Column<string>(type: "json", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    RecordedBy = table.Column<string>(type: "text", nullable: false),
                    RecordedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VerifiedBy = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pattas", x => x.Id);
                    table.CheckConstraint("CK_pattas_status", " \"Status\" IN ('Pending verification', 'Verified', 'Withdrawn') ");
                    table.ForeignKey(
                        name: "FK_pattas_properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_pattas_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "patta_log",
                columns: table => new
                {
                    Seq = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    PattaId = table.Column<string>(type: "text", nullable: false),
                    PropertyId = table.Column<string>(type: "text", nullable: false),
                    At = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Actor = table.Column<string>(type: "text", nullable: false),
                    Action = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: false),
                    TenantId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_patta_log", x => x.Seq);
                    table.ForeignKey(
                        name: "FK_patta_log_pattas_PattaId",
                        column: x => x.PattaId,
                        principalTable: "pattas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_patta_log_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_patta_log_PattaId",
                table: "patta_log",
                column: "PattaId");

            migrationBuilder.CreateIndex(
                name: "IX_patta_log_PropertyId",
                table: "patta_log",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_patta_log_TenantId",
                table: "patta_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_pattas_PropertyId",
                table: "pattas",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_pattas_TenantId",
                table: "pattas",
                column: "TenantId");

            // A Patta record is withdrawn, never deleted; its history is kept.
            migrationBuilder.Sql("""
                CREATE TRIGGER patta_log_fixed BEFORE UPDATE OR DELETE ON patta_log FOR EACH ROW EXECUTE FUNCTION refuse_change('patta history cannot be changed');
                CREATE TRIGGER pattas_no_delete BEFORE DELETE ON pattas FOR EACH ROW EXECUTE FUNCTION refuse_change('a patta record cannot be deleted');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP TRIGGER IF EXISTS pattas_no_delete ON pattas; DROP TRIGGER IF EXISTS patta_log_fixed ON patta_log;");

            migrationBuilder.DropTable(
                name: "patta_log");

            migrationBuilder.DropTable(
                name: "pattas");

            migrationBuilder.DropSequence(
                name: "partner_number");

            migrationBuilder.DropSequence(
                name: "patta_number");
        }
    }
}
