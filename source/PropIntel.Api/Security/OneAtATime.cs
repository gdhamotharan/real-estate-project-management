using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using PropIntel.Api.Data;

namespace PropIntel.Api.Security;

/// <summary>
/// Changes to one record wait for each other. The second person's request starts only after the first is saved, so it is
/// checked against what is there by then. Everything the action does is saved together, or not at all when it is refused.
/// `kind` names what is locked and `route` the part of the address that holds its id.
/// </summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class OneAtATimeAttribute(string kind, string route) : Attribute, IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var db = context.HttpContext.RequestServices.GetRequiredService<AppDb>();
        await using var turn = await db.Database.BeginTransactionAsync();
        await db.Lock($"{kind}:{context.RouteData.Values[route]}");
        var done = await next();
        // An action may have saved for good itself, to find out whether the database accepts it.
        if (db.Database.CurrentTransaction is not null && done.Exception is null && done.Result is ObjectResult { StatusCode: null or < 400 }) await turn.CommitAsync();
    }
}
