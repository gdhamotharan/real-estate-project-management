using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropIntel.Api.Data.Migrations
{
    /// <summary>The database itself refuses changes to history, whatever the application does.</summary>
    public partial class ProtectHistory : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                CREATE FUNCTION refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN RAISE EXCEPTION '%', TG_ARGV[0]; END $$;

                CREATE TRIGGER report_history_fixed BEFORE UPDATE OR DELETE ON report_history
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('report history cannot be changed');
                CREATE TRIGGER title_history_fixed BEFORE UPDATE OR DELETE ON title_history
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('title history cannot be changed');
                CREATE TRIGGER room_log_fixed BEFORE UPDATE OR DELETE ON room_log
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('access history cannot be changed');

                CREATE TRIGGER title_instruments_kept BEFORE DELETE ON title_instruments
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('an ownership entry is withdrawn, not deleted');
                CREATE TRIGGER data_rooms_kept BEFORE DELETE ON data_rooms
                    FOR EACH ROW EXECUTE FUNCTION refuse_change('a data room is closed, not deleted');

                -- A finalized report keeps its content. Only its status may move to Superseded.
                CREATE TRIGGER reports_final_is_fixed BEFORE UPDATE ON reports
                    FOR EACH ROW WHEN (OLD."Status" = 'Finalized' AND NEW."Status" <> 'Superseded')
                    EXECUTE FUNCTION refuse_change('a finalized report cannot be changed');
                CREATE TRIGGER reports_final_is_kept BEFORE DELETE ON reports
                    FOR EACH ROW WHEN (OLD."Status" IN ('Finalized', 'Superseded'))
                    EXECUTE FUNCTION refuse_change('a finalized report cannot be deleted');
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER report_history_fixed ON report_history;
                DROP TRIGGER title_history_fixed ON title_history;
                DROP TRIGGER room_log_fixed ON room_log;
                DROP TRIGGER title_instruments_kept ON title_instruments;
                DROP TRIGGER data_rooms_kept ON data_rooms;
                DROP TRIGGER reports_final_is_fixed ON reports;
                DROP TRIGGER reports_final_is_kept ON reports;
                DROP FUNCTION refuse_change();
                """);
        }
    }
}
