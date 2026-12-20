using System.Data.Common;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.ValueGeneration;

namespace PropIntel.Api.Data;

/// <summary>An organization. Its records are seen by its own people only.</summary>
public class Tenant
{
    /// <summary>The organization that everything recorded before there were organizations belongs to.</summary>
    public const string First = "demo";

    /// <summary>Made from the name once and never changed.</summary>
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    /// <summary>When off, nobody of the organization can sign in. Nothing is deleted.</summary>
    public bool Active { get; set; } = true;
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// The organization this request works in: that of the signed-in person, never one that the browser names.
/// None for a visitor and for the platform administrator, who therefore see no records at all.
/// </summary>
public class CurrentTenant(IHttpContextAccessor http)
{
    public const string Claim = "tenant";
    private string? _chosen;

    public string? Code => _chosen ?? (http.HttpContext?.User.FindFirstValue(Claim) is { Length: > 0 } code ? code : null);

    /// <summary>For work that the server does for an organization: first records and settings.</summary>
    public void Use(string code) => _chosen = code;
}

/// <summary>Gives every new row the organization of the request.</summary>
public class TenantValue : ValueGenerator<string>
{
    public override bool GeneratesTemporaryValues => false;
    public override string Next(EntityEntry entry) =>
        ((AppDb)entry.Context).Tenant ?? throw new InvalidOperationException($"{entry.Metadata.ClrType.Name} was added outside an organization");
}

/// <summary>
/// The second barrier. PostgreSQL is told the organization each time a connection is taken, and its row-level security
/// refuses every other organization's rows, whatever the query says.
/// </summary>
public class TenantGuard : DbConnectionInterceptor
{
    private const string Role = "propintel_app";
    private static volatile string? _command;

    public override async Task ConnectionOpenedAsync(DbConnection connection, ConnectionEndEventData data, CancellationToken cancel = default)
    {
        if (Command(connection, data) is not { } command) return;
        await using (command) await command.ExecuteNonQueryAsync(cancel);
    }

    public override void ConnectionOpened(DbConnection connection, ConnectionEndEventData data)
    {
        if (Command(connection, data) is not { } command) return;
        using (command) command.ExecuteNonQuery();
    }

    private static DbCommand? Command(DbConnection connection, ConnectionEndEventData data)
    {
        if (_command is null) return null;
        var command = connection.CreateCommand();
        command.CommandText = _command;
        var tenant = command.CreateParameter();
        (tenant.ParameterName, tenant.Value) = ("tenant", (data.Context as AppDb)?.Tenant ?? "");
        command.Parameters.Add(tenant);
        return command;
    }

    /// <summary>
    /// Run once after the migrations. Puts a policy on every table that has an organization, also on tables added later.
    /// A superuser is not held by policies, so the API then works as a plain role.
    /// </summary>
    public static async Task TurnOn(AppDb db)
    {
        await db.Database.ExecuteSqlRawAsync("""
            DO $$
            DECLARE t text;
            BEGIN
                FOR t IN SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables b USING (table_schema, table_name)
                    WHERE c.table_schema = 'public' AND b.table_type = 'BASE TABLE' AND c.column_name = 'TenantId' AND c.table_name NOT IN ('AspNetUsers', 'sign_in_log')
                LOOP
                    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
                    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
                    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = t AND policyname = 'own_organization') THEN
                        EXECUTE format('CREATE POLICY own_organization ON %I USING ("TenantId" = current_setting(''app.tenant'', true))', t);
                    END IF;
                END LOOP;
            END $$;
            """);
        var above = await db.Database.SqlQueryRaw<bool>("""SELECT rolsuper OR rolbypassrls AS "Value" FROM pg_roles WHERE rolname = current_user""").SingleAsync();
        if (above) await db.Database.ExecuteSqlRawAsync($"""
            DO $$ BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '{Role}') THEN CREATE ROLE {Role} NOLOGIN; END IF;
            END $$;
            GRANT USAGE ON SCHEMA public TO {Role};
            GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {Role};
            GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO {Role};
            """);
        _command = (above ? $"SET ROLE {Role}; " : "") + "SELECT set_config('app.tenant', @tenant, false)";
    }
}
