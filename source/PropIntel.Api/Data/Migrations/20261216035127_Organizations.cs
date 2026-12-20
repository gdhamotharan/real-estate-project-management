using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Organizations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_template_settings",
                table: "template_settings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_template_defaults",
                table: "template_defaults");

            migrationBuilder.DropIndex(
                name: "IX_services_Name",
                table: "services");

            migrationBuilder.DropPrimaryKey(
                name: "PK_integrations",
                table: "integrations");

            migrationBuilder.DropIndex(
                name: "IX_AspNetUsers_NameKey",
                table: "AspNetUsers");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "verification_requests",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "title_instruments",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "title_history",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "template_settings",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "template_defaults",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "tasks",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "sign_in_log",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "services",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "service_requests",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_requests",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_participants",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_log",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_grants",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_documents",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "room_comments",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "reports",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "report_history",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "properties",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "projects",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_types",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_steps",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_step_skills",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_step_skill_matches",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_step_roles",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_members",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_log",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_loans",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "project_files",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "person_attributes",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "partners",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "legal_records",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "legal_log",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "integrations",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "file_log",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "field_visits",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "drafts",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "document_files",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "doc_templates",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "data_rooms",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "attribute_definitions",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "assessments",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "assessment_log",
                type: "text",
                nullable: false,
                defaultValue: "demo");

            migrationBuilder.AddColumn<string>(
                name: "TenantId",
                table: "AspNetUsers",
                type: "text",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_template_settings",
                table: "template_settings",
                columns: new[] { "TenantId", "TemplateId" });

            migrationBuilder.AddPrimaryKey(
                name: "PK_template_defaults",
                table: "template_defaults",
                columns: new[] { "TenantId", "TypeId" });

            migrationBuilder.AddPrimaryKey(
                name: "PK_integrations",
                table: "integrations",
                columns: new[] { "TenantId", "Key" });

            migrationBuilder.CreateTable(
                name: "tenants",
                columns: table => new
                {
                    Code = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Active = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tenants", x => x.Code);
                });

            // Everything recorded so far belongs to one organization.
            migrationBuilder.Sql("""
                INSERT INTO tenants ("Code", "Name", "Active", "CreatedAt") VALUES ('demo', 'Demo organization', true, now());
                UPDATE "AspNetUsers" SET "TenantId" = 'demo';
                ALTER TABLE sign_in_log DISABLE TRIGGER sign_in_log_fixed;
                UPDATE sign_in_log SET "TenantId" = 'demo';
                ALTER TABLE sign_in_log ENABLE TRIGGER sign_in_log_fixed;
                """);

            migrationBuilder.CreateIndex(
                name: "IX_verification_requests_TenantId",
                table: "verification_requests",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_title_instruments_TenantId",
                table: "title_instruments",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_title_history_TenantId",
                table: "title_history",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_tasks_TenantId",
                table: "tasks",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_services_TenantId_Name",
                table: "services",
                columns: new[] { "TenantId", "Name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_TenantId",
                table: "service_requests",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_requests_TenantId",
                table: "room_requests",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_participants_TenantId",
                table: "room_participants",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_log_TenantId",
                table: "room_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_grants_TenantId",
                table: "room_grants",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_documents_TenantId",
                table: "room_documents",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_room_comments_TenantId",
                table: "room_comments",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_reports_TenantId",
                table: "reports",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_report_history_TenantId",
                table: "report_history",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_properties_TenantId",
                table: "properties",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_projects_TenantId",
                table: "projects",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_types_TenantId",
                table: "project_types",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_steps_TenantId",
                table: "project_steps",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_step_skills_TenantId",
                table: "project_step_skills",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_step_skill_matches_TenantId",
                table: "project_step_skill_matches",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_step_roles_TenantId",
                table: "project_step_roles",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_members_TenantId",
                table: "project_members",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_log_TenantId",
                table: "project_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_loans_TenantId",
                table: "project_loans",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_project_files_TenantId",
                table: "project_files",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_person_attributes_TenantId",
                table: "person_attributes",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_partners_TenantId",
                table: "partners",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_legal_records_TenantId",
                table: "legal_records",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_legal_log_TenantId",
                table: "legal_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_file_log_TenantId",
                table: "file_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_field_visits_TenantId",
                table: "field_visits",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_drafts_TenantId",
                table: "drafts",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_document_files_TenantId",
                table: "document_files",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_doc_templates_TenantId",
                table: "doc_templates",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_data_rooms_TenantId",
                table: "data_rooms",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_attribute_definitions_TenantId",
                table: "attribute_definitions",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_assessments_TenantId",
                table: "assessments",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_assessment_log_TenantId",
                table: "assessment_log",
                column: "TenantId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUsers_TenantId_NameKey",
                table: "AspNetUsers",
                columns: new[] { "TenantId", "NameKey" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_AspNetUsers_tenants_TenantId",
                table: "AspNetUsers",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_assessment_log_tenants_TenantId",
                table: "assessment_log",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_assessments_tenants_TenantId",
                table: "assessments",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_attribute_definitions_tenants_TenantId",
                table: "attribute_definitions",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_data_rooms_tenants_TenantId",
                table: "data_rooms",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_doc_templates_tenants_TenantId",
                table: "doc_templates",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_document_files_tenants_TenantId",
                table: "document_files",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_drafts_tenants_TenantId",
                table: "drafts",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_field_visits_tenants_TenantId",
                table: "field_visits",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_file_log_tenants_TenantId",
                table: "file_log",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_legal_log_tenants_TenantId",
                table: "legal_log",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_legal_records_tenants_TenantId",
                table: "legal_records",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_partners_tenants_TenantId",
                table: "partners",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_person_attributes_tenants_TenantId",
                table: "person_attributes",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_files_tenants_TenantId",
                table: "project_files",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_loans_tenants_TenantId",
                table: "project_loans",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_log_tenants_TenantId",
                table: "project_log",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_members_tenants_TenantId",
                table: "project_members",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_step_roles_tenants_TenantId",
                table: "project_step_roles",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_step_skill_matches_tenants_TenantId",
                table: "project_step_skill_matches",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_step_skills_tenants_TenantId",
                table: "project_step_skills",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_steps_tenants_TenantId",
                table: "project_steps",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_project_types_tenants_TenantId",
                table: "project_types",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_projects_tenants_TenantId",
                table: "projects",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_properties_tenants_TenantId",
                table: "properties",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_report_history_tenants_TenantId",
                table: "report_history",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_reports_tenants_TenantId",
                table: "reports",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_comments_tenants_TenantId",
                table: "room_comments",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_documents_tenants_TenantId",
                table: "room_documents",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_grants_tenants_TenantId",
                table: "room_grants",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_log_tenants_TenantId",
                table: "room_log",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_participants_tenants_TenantId",
                table: "room_participants",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_room_requests_tenants_TenantId",
                table: "room_requests",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_service_requests_tenants_TenantId",
                table: "service_requests",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_services_tenants_TenantId",
                table: "services",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_tasks_tenants_TenantId",
                table: "tasks",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_title_history_tenants_TenantId",
                table: "title_history",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_title_instruments_tenants_TenantId",
                table: "title_instruments",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_verification_requests_tenants_TenantId",
                table: "verification_requests",
                column: "TenantId",
                principalTable: "tenants",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            // From here on a row without an organization is a mistake, so nothing is filled in for it.
            migrationBuilder.Sql("""
                DO $$
                DECLARE t text;
                BEGIN
                    FOR t IN SELECT table_name FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'TenantId' AND column_default IS NOT NULL
                    LOOP EXECUTE format('ALTER TABLE %I ALTER COLUMN "TenantId" DROP DEFAULT', t); END LOOP;
                END $$;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DO $$
                DECLARE t text;
                BEGIN
                    IF (SELECT count(*) FROM tenants) > 1 THEN RAISE EXCEPTION 'there is more than one organization, and going back would mix their records'; END IF;
                    FOR t IN SELECT tablename FROM pg_policies WHERE schemaname = 'public' AND policyname = 'own_organization'
                    LOOP
                        EXECUTE format('DROP POLICY own_organization ON %I', t);
                        EXECUTE format('ALTER TABLE %I NO FORCE ROW LEVEL SECURITY', t);
                        EXECUTE format('ALTER TABLE %I DISABLE ROW LEVEL SECURITY', t);
                    END LOOP;
                END $$;
                """);

            migrationBuilder.DropForeignKey(
                name: "FK_AspNetUsers_tenants_TenantId",
                table: "AspNetUsers");

            migrationBuilder.DropForeignKey(
                name: "FK_assessment_log_tenants_TenantId",
                table: "assessment_log");

            migrationBuilder.DropForeignKey(
                name: "FK_assessments_tenants_TenantId",
                table: "assessments");

            migrationBuilder.DropForeignKey(
                name: "FK_attribute_definitions_tenants_TenantId",
                table: "attribute_definitions");

            migrationBuilder.DropForeignKey(
                name: "FK_data_rooms_tenants_TenantId",
                table: "data_rooms");

            migrationBuilder.DropForeignKey(
                name: "FK_doc_templates_tenants_TenantId",
                table: "doc_templates");

            migrationBuilder.DropForeignKey(
                name: "FK_document_files_tenants_TenantId",
                table: "document_files");

            migrationBuilder.DropForeignKey(
                name: "FK_drafts_tenants_TenantId",
                table: "drafts");

            migrationBuilder.DropForeignKey(
                name: "FK_field_visits_tenants_TenantId",
                table: "field_visits");

            migrationBuilder.DropForeignKey(
                name: "FK_file_log_tenants_TenantId",
                table: "file_log");

            migrationBuilder.DropForeignKey(
                name: "FK_legal_log_tenants_TenantId",
                table: "legal_log");

            migrationBuilder.DropForeignKey(
                name: "FK_legal_records_tenants_TenantId",
                table: "legal_records");

            migrationBuilder.DropForeignKey(
                name: "FK_partners_tenants_TenantId",
                table: "partners");

            migrationBuilder.DropForeignKey(
                name: "FK_person_attributes_tenants_TenantId",
                table: "person_attributes");

            migrationBuilder.DropForeignKey(
                name: "FK_project_files_tenants_TenantId",
                table: "project_files");

            migrationBuilder.DropForeignKey(
                name: "FK_project_loans_tenants_TenantId",
                table: "project_loans");

            migrationBuilder.DropForeignKey(
                name: "FK_project_log_tenants_TenantId",
                table: "project_log");

            migrationBuilder.DropForeignKey(
                name: "FK_project_members_tenants_TenantId",
                table: "project_members");

            migrationBuilder.DropForeignKey(
                name: "FK_project_step_roles_tenants_TenantId",
                table: "project_step_roles");

            migrationBuilder.DropForeignKey(
                name: "FK_project_step_skill_matches_tenants_TenantId",
                table: "project_step_skill_matches");

            migrationBuilder.DropForeignKey(
                name: "FK_project_step_skills_tenants_TenantId",
                table: "project_step_skills");

            migrationBuilder.DropForeignKey(
                name: "FK_project_steps_tenants_TenantId",
                table: "project_steps");

            migrationBuilder.DropForeignKey(
                name: "FK_project_types_tenants_TenantId",
                table: "project_types");

            migrationBuilder.DropForeignKey(
                name: "FK_projects_tenants_TenantId",
                table: "projects");

            migrationBuilder.DropForeignKey(
                name: "FK_properties_tenants_TenantId",
                table: "properties");

            migrationBuilder.DropForeignKey(
                name: "FK_report_history_tenants_TenantId",
                table: "report_history");

            migrationBuilder.DropForeignKey(
                name: "FK_reports_tenants_TenantId",
                table: "reports");

            migrationBuilder.DropForeignKey(
                name: "FK_room_comments_tenants_TenantId",
                table: "room_comments");

            migrationBuilder.DropForeignKey(
                name: "FK_room_documents_tenants_TenantId",
                table: "room_documents");

            migrationBuilder.DropForeignKey(
                name: "FK_room_grants_tenants_TenantId",
                table: "room_grants");

            migrationBuilder.DropForeignKey(
                name: "FK_room_log_tenants_TenantId",
                table: "room_log");

            migrationBuilder.DropForeignKey(
                name: "FK_room_participants_tenants_TenantId",
                table: "room_participants");

            migrationBuilder.DropForeignKey(
                name: "FK_room_requests_tenants_TenantId",
                table: "room_requests");

            migrationBuilder.DropForeignKey(
                name: "FK_service_requests_tenants_TenantId",
                table: "service_requests");

            migrationBuilder.DropForeignKey(
                name: "FK_services_tenants_TenantId",
                table: "services");

            migrationBuilder.DropForeignKey(
                name: "FK_tasks_tenants_TenantId",
                table: "tasks");

            migrationBuilder.DropForeignKey(
                name: "FK_title_history_tenants_TenantId",
                table: "title_history");

            migrationBuilder.DropForeignKey(
                name: "FK_title_instruments_tenants_TenantId",
                table: "title_instruments");

            migrationBuilder.DropForeignKey(
                name: "FK_verification_requests_tenants_TenantId",
                table: "verification_requests");

            migrationBuilder.DropTable(
                name: "tenants");

            migrationBuilder.DropIndex(
                name: "IX_verification_requests_TenantId",
                table: "verification_requests");

            migrationBuilder.DropIndex(
                name: "IX_title_instruments_TenantId",
                table: "title_instruments");

            migrationBuilder.DropIndex(
                name: "IX_title_history_TenantId",
                table: "title_history");

            migrationBuilder.DropPrimaryKey(
                name: "PK_template_settings",
                table: "template_settings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_template_defaults",
                table: "template_defaults");

            migrationBuilder.DropIndex(
                name: "IX_tasks_TenantId",
                table: "tasks");

            migrationBuilder.DropIndex(
                name: "IX_services_TenantId_Name",
                table: "services");

            migrationBuilder.DropIndex(
                name: "IX_service_requests_TenantId",
                table: "service_requests");

            migrationBuilder.DropIndex(
                name: "IX_room_requests_TenantId",
                table: "room_requests");

            migrationBuilder.DropIndex(
                name: "IX_room_participants_TenantId",
                table: "room_participants");

            migrationBuilder.DropIndex(
                name: "IX_room_log_TenantId",
                table: "room_log");

            migrationBuilder.DropIndex(
                name: "IX_room_grants_TenantId",
                table: "room_grants");

            migrationBuilder.DropIndex(
                name: "IX_room_documents_TenantId",
                table: "room_documents");

            migrationBuilder.DropIndex(
                name: "IX_room_comments_TenantId",
                table: "room_comments");

            migrationBuilder.DropIndex(
                name: "IX_reports_TenantId",
                table: "reports");

            migrationBuilder.DropIndex(
                name: "IX_report_history_TenantId",
                table: "report_history");

            migrationBuilder.DropIndex(
                name: "IX_properties_TenantId",
                table: "properties");

            migrationBuilder.DropIndex(
                name: "IX_projects_TenantId",
                table: "projects");

            migrationBuilder.DropIndex(
                name: "IX_project_types_TenantId",
                table: "project_types");

            migrationBuilder.DropIndex(
                name: "IX_project_steps_TenantId",
                table: "project_steps");

            migrationBuilder.DropIndex(
                name: "IX_project_step_skills_TenantId",
                table: "project_step_skills");

            migrationBuilder.DropIndex(
                name: "IX_project_step_skill_matches_TenantId",
                table: "project_step_skill_matches");

            migrationBuilder.DropIndex(
                name: "IX_project_step_roles_TenantId",
                table: "project_step_roles");

            migrationBuilder.DropIndex(
                name: "IX_project_members_TenantId",
                table: "project_members");

            migrationBuilder.DropIndex(
                name: "IX_project_log_TenantId",
                table: "project_log");

            migrationBuilder.DropIndex(
                name: "IX_project_loans_TenantId",
                table: "project_loans");

            migrationBuilder.DropIndex(
                name: "IX_project_files_TenantId",
                table: "project_files");

            migrationBuilder.DropIndex(
                name: "IX_person_attributes_TenantId",
                table: "person_attributes");

            migrationBuilder.DropIndex(
                name: "IX_partners_TenantId",
                table: "partners");

            migrationBuilder.DropIndex(
                name: "IX_legal_records_TenantId",
                table: "legal_records");

            migrationBuilder.DropIndex(
                name: "IX_legal_log_TenantId",
                table: "legal_log");

            migrationBuilder.DropPrimaryKey(
                name: "PK_integrations",
                table: "integrations");

            migrationBuilder.DropIndex(
                name: "IX_file_log_TenantId",
                table: "file_log");

            migrationBuilder.DropIndex(
                name: "IX_field_visits_TenantId",
                table: "field_visits");

            migrationBuilder.DropIndex(
                name: "IX_drafts_TenantId",
                table: "drafts");

            migrationBuilder.DropIndex(
                name: "IX_document_files_TenantId",
                table: "document_files");

            migrationBuilder.DropIndex(
                name: "IX_doc_templates_TenantId",
                table: "doc_templates");

            migrationBuilder.DropIndex(
                name: "IX_data_rooms_TenantId",
                table: "data_rooms");

            migrationBuilder.DropIndex(
                name: "IX_attribute_definitions_TenantId",
                table: "attribute_definitions");

            migrationBuilder.DropIndex(
                name: "IX_assessments_TenantId",
                table: "assessments");

            migrationBuilder.DropIndex(
                name: "IX_assessment_log_TenantId",
                table: "assessment_log");

            migrationBuilder.DropIndex(
                name: "IX_AspNetUsers_TenantId_NameKey",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "verification_requests");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "title_instruments");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "title_history");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "template_settings");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "template_defaults");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "tasks");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "sign_in_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "services");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_requests");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_participants");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_grants");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_documents");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "room_comments");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "reports");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "report_history");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "properties");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "projects");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_types");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_step_skills");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_step_skill_matches");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_step_roles");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_members");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_loans");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "project_files");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "person_attributes");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "legal_records");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "legal_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "integrations");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "file_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "field_visits");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "drafts");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "document_files");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "doc_templates");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "data_rooms");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "attribute_definitions");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "assessments");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "assessment_log");

            migrationBuilder.DropColumn(
                name: "TenantId",
                table: "AspNetUsers");

            migrationBuilder.AddPrimaryKey(
                name: "PK_template_settings",
                table: "template_settings",
                column: "TemplateId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_template_defaults",
                table: "template_defaults",
                column: "TypeId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_integrations",
                table: "integrations",
                column: "Key");

            migrationBuilder.CreateIndex(
                name: "IX_services_Name",
                table: "services",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUsers_NameKey",
                table: "AspNetUsers",
                column: "NameKey",
                unique: true);
        }
    }
}
