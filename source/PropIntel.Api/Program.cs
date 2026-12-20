using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using PropIntel.Api.Controllers;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

var connection = config.GetConnectionString("PropIntel")
    ?? throw new InvalidOperationException("Set ConnectionStrings:PropIntel (see README.md).");
// Another database on the same server, for example the demo one, without repeating the password: Database:Name=propintel_demo.
if (config["Database:Name"] is { Length: > 0 } databaseName)
    connection = new Npgsql.NpgsqlConnectionStringBuilder(connection) { Database = databaseName }.ConnectionString;
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<CurrentTenant>();
builder.Services.AddSingleton<TenantGuard>();
builder.Services.AddDbContext<AppDb>((services, o) => o.UseNpgsql(connection).AddInterceptors(services.GetRequiredService<TenantGuard>()));

var seed = Seeder.Folder;
builder.Services.AddSingleton(new Catalog(seed, config.GetValue<bool>("UseLocalSample")));
builder.Services.AddScoped<Records>();
builder.Services.AddScoped<WorkView>();
builder.Services.AddScoped<ReportContent>();

builder.Services.AddDataProtection().SetApplicationName("PropIntel");
builder.Services.AddHttpClient(ExternalApi.ClientName).ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
builder.Services.AddScoped<ExternalApi>();
builder.Services.AddScoped<ClaudeExtractor>();
builder.Services.AddScoped<ITextExtractor>(services => services.GetRequiredService<ClaudeExtractor>());
builder.Services.AddSingleton<FileStore>();

builder.Services.AddAuthentication(IdentityConstants.ApplicationScheme).AddIdentityCookies();
builder.Services.AddIdentityCore<AppUser>(o =>
    {
        o.Password.RequiredLength = 10;
        o.Password.RequireNonAlphanumeric = false;
        o.User.RequireUniqueEmail = true;
        o.Lockout.MaxFailedAccessAttempts = 5;
        o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    })
    .AddRoles<IdentityRole>().AddEntityFrameworkStores<AppDb>().AddSignInManager().AddClaimsPrincipalFactory<UserClaims>();
// Checked on every request, so a disabled account or a changed role takes effect at once.
builder.Services.Configure<SecurityStampValidatorOptions>(o => o.ValidationInterval = TimeSpan.Zero);
builder.Services.AddScoped<ISecurityStampValidator, SecurityStampValidator<AppUser>>();
builder.Services.ConfigureApplicationCookie(o =>
{
    o.Cookie.Name = "propintel";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Strict;
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.SlidingExpiration = true;
    // An API answers with a status, not a redirect to a login page.
    static Task Say(HttpResponse response, int status, string error)
    {
        response.StatusCode = status;
        return response.WriteAsJsonAsync(new { error });
    }
    o.Events.OnRedirectToLogin = c => Say(c.Response, 401, "Please sign in");
    o.Events.OnRedirectToAccessDenied = c => Say(c.Response, 403, "You do not have permission to do this");
});
// Everything needs a signed-in user unless it says otherwise.
builder.Services.AddAuthorization(o => o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

// The public form is limited for each address, so it cannot be used to fill the database.
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.OnRejected = async (c, token) => await c.HttpContext.Response.WriteAsJsonAsync(new { error = "Too many requests. Try again later." }, token);
    o.AddPolicy(DemoController.RateLimit, context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(10) }));
});

builder.Services.AddScoped<OwnerScope>();
builder.Services.AddControllers(o =>
    {
        o.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
        o.Filters.AddService<OwnerScope>();
    })
    .AddJsonOptions(o =>
    {
        o.JsonSerializerOptions.Converters.Add(new LooseString());
        o.JsonSerializerOptions.Converters.Add(new LooseStringList());
        o.JsonSerializerOptions.Converters.Add(new UtcTime());
    })
    .ConfigureApiBehaviorOptions(o => o.InvalidModelStateResponseFactory = _ => new BadRequestObjectResult(new { error = "Invalid request" }));

builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 256 * 1024);

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    // Creates the database if needed and brings its tables up to date.
    await db.Database.MigrateAsync();
    await TenantGuard.TurnOn(db);
    scope.ServiceProvider.GetRequiredService<CurrentTenant>().Use(Tenant.First);
    await Seeder.Run(db, seed);
}
using (var scope = app.Services.CreateScope())
{
    await Seeder.Accounts(scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>(), scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>(), config, app.Logger);
    foreach (var code in await scope.ServiceProvider.GetRequiredService<AppDb>().Tenants.Select(t => t.Code).ToListAsync())
    {
        using var own = app.Services.CreateScope();
        own.ServiceProvider.GetRequiredService<CurrentTenant>().Use(code);
        await Seeder.Settings(own.ServiceProvider.GetRequiredService<AppDb>(), seed);
    }
}

if (config["BasePath"] is { Length: > 1 } basePath) app.UsePathBase(basePath);
app.UseExceptionHandler(error => error.Run(async context =>
    await context.Response.WriteAsJsonAsync(new { error = "Server error" })));

// Copy the React build into wwwroot to serve the app and the API from one place.
// The page names the current script files, so a browser must check it each time.
var pages = new StaticFileOptions
{
    OnPrepareResponse = file => { if (file.File.Name.EndsWith(".html")) file.Context.Response.Headers.CacheControl = "no-cache"; },
};
app.UseDefaultFiles();
app.UseStaticFiles(pages);
app.UseRouting();
// Only JSON may change anything, so a form on another website cannot post here.
// A file upload is a form, so it must also carry a header that another website cannot add.
app.Use(async (context, next) =>
{
    if (HttpMethods.IsPost(context.Request.Method) && context.Request.Path.StartsWithSegments("/api") && !context.Request.HasJsonContentType()
        && !(context.Request.HasFormContentType && context.Request.Headers["X-PropIntel"] == "upload"))
    {
        context.Response.StatusCode = 415;
        await context.Response.WriteAsJsonAsync(new { error = "Invalid request" });
        return;
    }
    await next();
});
app.UseAuthentication();
// A cookie from before there were organizations names none: sign in again.
app.Use(async (context, next) =>
{
    if (context.User.Identity?.IsAuthenticated == true && !context.User.HasClaim(c => c.Type == CurrentTenant.Claim) && !context.User.IsInRole(Roles.Platform))
    {
        await context.SignOutAsync(IdentityConstants.ApplicationScheme);
        context.User = new System.Security.Claims.ClaimsPrincipal(new System.Security.Claims.ClaimsIdentity());
    }
    await next();
});
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();
app.Map("/api/{**rest}", () => Results.Json(new { error = "Unknown endpoint" }, statusCode: 404)).AllowAnonymous();
app.MapFallbackToFile("index.html", pages).AllowAnonymous();

app.Run();
