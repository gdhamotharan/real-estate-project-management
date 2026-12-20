using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class StepSkillMapping : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_person_attributes_attribute_definitions_Definition",
                table: "person_attributes");

            migrationBuilder.AddUniqueConstraint(
                name: "AK_person_attributes_Id_Person_Definition",
                table: "person_attributes",
                columns: new[] { "Id", "Person", "Definition" });

            migrationBuilder.CreateTable(
                name: "project_step_roles",
                columns: table => new
                {
                    ProjectId = table.Column<string>(type: "text", nullable: false),
                    StepKey = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_step_roles", x => new { x.ProjectId, x.StepKey, x.Role });
                    table.CheckConstraint("CK_project_step_roles_role", " \"Role\" IN ('Owner', 'Field worker', 'Advocate', 'Surveyor', 'Property valuer', 'Bank valuer', 'Other worker') ");
                    table.ForeignKey(
                        name: "FK_project_step_roles_project_steps_ProjectId_StepKey",
                        columns: x => new { x.ProjectId, x.StepKey },
                        principalTable: "project_steps",
                        principalColumns: new[] { "ProjectId", "Key" },
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "project_step_skills",
                columns: table => new
                {
                    ProjectId = table.Column<string>(type: "text", nullable: false),
                    StepKey = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    Skill = table.Column<string>(type: "text", nullable: false),
                    Minimum = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_step_skills", x => new { x.ProjectId, x.StepKey, x.Role, x.Skill });
                    table.ForeignKey(
                        name: "FK_project_step_skills_attribute_definitions_Skill",
                        column: x => x.Skill,
                        principalTable: "attribute_definitions",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_project_step_skills_project_step_roles_ProjectId_StepKey_Ro~",
                        columns: x => new { x.ProjectId, x.StepKey, x.Role },
                        principalTable: "project_step_roles",
                        principalColumns: new[] { "ProjectId", "StepKey", "Role" },
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_project_step_skills_project_steps_ProjectId_StepKey",
                        columns: x => new { x.ProjectId, x.StepKey },
                        principalTable: "project_steps",
                        principalColumns: new[] { "ProjectId", "Key" },
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "project_step_skill_matches",
                columns: table => new
                {
                    ProjectId = table.Column<string>(type: "text", nullable: false),
                    StepKey = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    Skill = table.Column<string>(type: "text", nullable: false),
                    PersonAttributeId = table.Column<long>(type: "bigint", nullable: false),
                    Person = table.Column<string>(type: "text", nullable: false),
                    Day = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_step_skill_matches", x => new { x.ProjectId, x.StepKey, x.Role, x.Skill });
                    table.CheckConstraint("CK_project_step_skill_matches_day", "(\"Day\" = '' OR \"Day\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND \"Day\" <> '' ");
                    table.ForeignKey(
                        name: "FK_project_step_skill_matches_person_attributes_PersonAttribut~",
                        columns: x => new { x.PersonAttributeId, x.Person, x.Skill },
                        principalTable: "person_attributes",
                        principalColumns: new[] { "Id", "Person", "Definition" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_project_step_skill_matches_project_step_skills_ProjectId_St~",
                        columns: x => new { x.ProjectId, x.StepKey, x.Role, x.Skill },
                        principalTable: "project_step_skills",
                        principalColumns: new[] { "ProjectId", "StepKey", "Role", "Skill" },
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_project_step_skill_matches_project_steps_ProjectId_StepKey",
                        columns: x => new { x.ProjectId, x.StepKey },
                        principalTable: "project_steps",
                        principalColumns: new[] { "ProjectId", "Key" },
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_project_steps_Assignee",
                table: "project_steps",
                column: "Assignee");

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_dates",
                table: "project_steps",
                sql: "(\"StartOn\" = '' OR \"StartOn\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"DueOn\" = '' OR \"DueOn\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"StartOn\" = '' OR (\"DueOn\" <> '' AND \"StartOn\" COLLATE \"C\" <= \"DueOn\" COLLATE \"C\"))");

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_stage",
                table: "project_steps",
                sql: " \"Stage\" BETWEEN 1 AND 20 ");

            migrationBuilder.AddCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps",
                sql: " \"Status\" IN ('Not started', 'In progress', 'Submitted', 'Returned', 'Approved', 'On hold') ");

            migrationBuilder.AddCheckConstraint(
                name: "CK_person_attributes_dates",
                table: "person_attributes",
                sql: "(\"ValidFrom\" = '' OR \"ValidFrom\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"ValidTo\" = '' OR \"ValidTo\" ~ '^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$') AND (\"ValidFrom\" = '' OR \"ValidTo\" = '' OR \"ValidFrom\" COLLATE \"C\" <= \"ValidTo\" COLLATE \"C\")");

            migrationBuilder.AddCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions",
                sql: " \"Kind\" IN ('skill', 'certification', 'feature') ");

            migrationBuilder.AddCheckConstraint(
                name: "CK_attribute_definitions_value",
                table: "attribute_definitions",
                sql: " \"ValueType\" IN ('flag', 'number', 'text', 'date', 'choice') AND (\"ValueType\" <> 'choice' OR cardinality(\"Choices\") >= 2) ");

            migrationBuilder.CreateIndex(
                name: "IX_project_step_skill_matches_PersonAttributeId_Person_Skill",
                table: "project_step_skill_matches",
                columns: new[] { "PersonAttributeId", "Person", "Skill" });

            migrationBuilder.CreateIndex(
                name: "IX_project_step_skills_Skill",
                table: "project_step_skills",
                column: "Skill");

            migrationBuilder.AddForeignKey(
                name: "FK_person_attributes_attribute_definitions_Definition",
                table: "person_attributes",
                column: "Definition",
                principalTable: "attribute_definitions",
                principalColumn: "Code",
                onDelete: ReferentialAction.Restrict);

            // What the two list columns held moves to the new tables before they are dropped.
            migrationBuilder.Sql("""
                INSERT INTO project_step_roles ("ProjectId", "StepKey", "Role", "Position")
                SELECT s."ProjectId", s."Key", r.role, min(r.n) - 1 FROM project_steps s, unnest(s."Roles") WITH ORDINALITY AS r(role, n)
                GROUP BY s."ProjectId", s."Key", r.role;

                INSERT INTO project_step_skills ("ProjectId", "StepKey", "Role", "Skill", "Minimum")
                SELECT DISTINCT s."ProjectId", s."Key", r."Role", d."Code", '' FROM project_steps s
                JOIN project_step_roles r ON r."ProjectId" = s."ProjectId" AND r."StepKey" = s."Key"
                JOIN attribute_definitions d ON d."Code" = ANY (s."Requires");

                -- For people already assigned, the record that was valid on the day of the work, the longest lasting one.
                INSERT INTO project_step_skill_matches ("ProjectId", "StepKey", "Role", "Skill", "PersonAttributeId", "Person", "Day")
                SELECT DISTINCT ON (k."ProjectId", k."StepKey", k."Role", k."Skill") k."ProjectId", k."StepKey", k."Role", k."Skill", g."Id", g."Person", w.day
                FROM project_step_skills k
                JOIN project_steps s ON s."ProjectId" = k."ProjectId" AND s."Key" = k."StepKey"
                JOIN project_members m ON m."ProjectId" = s."ProjectId" AND m."Name" = s."Assignee" AND m."Role" = k."Role"
                JOIN person_attributes g ON g."Person" = s."Assignee" AND g."Definition" = k."Skill"
                CROSS JOIN LATERAL (SELECT CASE WHEN s."DueOn" <> '' THEN s."DueOn" ELSE to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') END AS day) w
                WHERE (g."ValidFrom" = '' OR g."ValidFrom" COLLATE "C" <= w.day) AND (g."ValidTo" = '' OR g."ValidTo" COLLATE "C" >= w.day)
                ORDER BY k."ProjectId", k."StepKey", k."Role", k."Skill", (CASE WHEN g."ValidTo" = '' THEN '9999' ELSE g."ValidTo" END) COLLATE "C" DESC, g."Id";
                """);

            migrationBuilder.DropColumn(
                name: "Requires",
                table: "project_steps");

            migrationBuilder.DropColumn(
                name: "Roles",
                table: "project_steps");

            // Checked when the transaction ends, whichever table was changed: an open step that is assigned belongs to a
            // member who holds one of its roles and has a matching record for everything that role needs.
            migrationBuilder.Sql("""
                CREATE FUNCTION check_step_assignment() RETURNS trigger LANGUAGE plpgsql AS $$
                DECLARE
                    project text;
                    step text;
                BEGIN
                    IF TG_OP = 'DELETE' THEN project := OLD."ProjectId"; ELSE project := NEW."ProjectId"; END IF;
                    SELECT s."Title" INTO step FROM project_steps s
                    WHERE s."ProjectId" = project AND s."Status" <> 'Approved' AND (
                        EXISTS (SELECT 1 FROM project_step_skill_matches x WHERE x."ProjectId" = s."ProjectId" AND x."StepKey" = s."Key" AND x."Person" <> s."Assignee")
                        OR (s."Assignee" <> '' AND NOT EXISTS (
                            SELECT 1 FROM project_step_roles r
                            JOIN project_members m ON m."ProjectId" = r."ProjectId" AND m."Role" = r."Role" AND m."Name" = s."Assignee"
                            WHERE r."ProjectId" = s."ProjectId" AND r."StepKey" = s."Key" AND NOT EXISTS (
                                SELECT 1 FROM project_step_skills k
                                WHERE k."ProjectId" = r."ProjectId" AND k."StepKey" = r."StepKey" AND k."Role" = r."Role" AND NOT EXISTS (
                                    SELECT 1 FROM project_step_skill_matches x
                                    WHERE x."ProjectId" = k."ProjectId" AND x."StepKey" = k."StepKey" AND x."Role" = k."Role" AND x."Skill" = k."Skill")))))
                    LIMIT 1;
                    IF step IS NOT NULL THEN
                        RAISE EXCEPTION 'the person assigned to "%" does not have a role and the skills it needs', step USING ERRCODE = 'check_violation';
                    END IF;
                    RETURN NULL;
                END $$;
                CREATE CONSTRAINT TRIGGER project_steps_assignment AFTER INSERT OR UPDATE OF "Assignee", "Status" ON project_steps
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW."Assignee" <> '') EXECUTE FUNCTION check_step_assignment();
                CREATE CONSTRAINT TRIGGER project_members_assignment AFTER UPDATE OR DELETE ON project_members
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_step_assignment();
                CREATE CONSTRAINT TRIGGER project_step_roles_assignment AFTER UPDATE OR DELETE ON project_step_roles
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_step_assignment();
                CREATE CONSTRAINT TRIGGER project_step_skills_assignment AFTER INSERT OR UPDATE ON project_step_skills
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_step_assignment();
                CREATE CONSTRAINT TRIGGER project_step_skill_matches_assignment AFTER INSERT OR UPDATE OR DELETE ON project_step_skill_matches
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_step_assignment();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_person_attributes_attribute_definitions_Definition",
                table: "person_attributes");

            migrationBuilder.AddColumn<List<string>>(
                name: "Requires",
                table: "project_steps",
                type: "text[]",
                nullable: false,
                defaultValue: new List<string>());

            migrationBuilder.AddColumn<List<string>>(
                name: "Roles",
                table: "project_steps",
                type: "text[]",
                nullable: false,
                defaultValue: new List<string>());

            migrationBuilder.Sql("""
                DROP TRIGGER project_steps_assignment ON project_steps;
                DROP TRIGGER project_members_assignment ON project_members;
                UPDATE project_steps s SET
                    "Roles" = ARRAY(SELECT r."Role" FROM project_step_roles r WHERE r."ProjectId" = s."ProjectId" AND r."StepKey" = s."Key" ORDER BY r."Position"),
                    "Requires" = ARRAY(SELECT DISTINCT k."Skill" FROM project_step_skills k WHERE k."ProjectId" = s."ProjectId" AND k."StepKey" = s."Key");
                """);

            migrationBuilder.DropTable(
                name: "project_step_skill_matches");

            migrationBuilder.DropTable(
                name: "project_step_skills");

            migrationBuilder.DropTable(
                name: "project_step_roles");

            migrationBuilder.Sql("DROP FUNCTION check_step_assignment();");

            migrationBuilder.DropIndex(
                name: "IX_project_steps_Assignee",
                table: "project_steps");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_dates",
                table: "project_steps");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_stage",
                table: "project_steps");

            migrationBuilder.DropCheckConstraint(
                name: "CK_project_steps_status",
                table: "project_steps");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_person_attributes_Id_Person_Definition",
                table: "person_attributes");

            migrationBuilder.DropCheckConstraint(
                name: "CK_person_attributes_dates",
                table: "person_attributes");

            migrationBuilder.DropCheckConstraint(
                name: "CK_attribute_definitions_kind",
                table: "attribute_definitions");

            migrationBuilder.DropCheckConstraint(
                name: "CK_attribute_definitions_value",
                table: "attribute_definitions");

            migrationBuilder.AddForeignKey(
                name: "FK_person_attributes_attribute_definitions_Definition",
                table: "person_attributes",
                column: "Definition",
                principalTable: "attribute_definitions",
                principalColumn: "Code",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
