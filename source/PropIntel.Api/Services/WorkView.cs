using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>Who is asking: their projects are those they have a role on, or all for an administrator.</summary>
public record Viewer(string Name, bool Admin);

public record Happening(DateTime At, string Actor, string Action, string What, string PropertyId, string ProjectId, string Project, string Property);
public record OpenStep(string ProjectId, string Project, string Step, string Status, string Assignee, string DueOn, bool Overdue);
public record Performance(string Step, int Approved, double? AverageDays);

/// <summary>What the dashboard, the property pages and the reports show of the work. Everything is worked out from the records when asked.</summary>
public class WorkView(AppDb db)
{
    private IQueryable<Project> Projects() => db.Projects.AsNoTracking().Include(p => p.Members).Include(p => p.Steps).AsSplitQuery();

    public async Task<List<Project>> Seen(Viewer viewer) =>
        (await Projects().OrderBy(p => p.Id).ToListAsync()).Where(p => viewer.Admin || p.Members.Any(m => m.Name == viewer.Name)).ToList();

    /// <summary>Puts the status of the work, the open risk and the number of documents on each property. They are shown, not saved.</summary>
    public async Task<List<Property>> Live(List<Property> properties)
    {
        var ids = properties.Select(p => p.Id).ToList();
        var projects = (await Projects().OrderBy(p => p.Id).ToListAsync()).Where(p => p.PropertyIds.Any(ids.Contains)).ToList();
        var titles = await db.TitleInstruments.AsNoTracking().Where(t => ids.Contains(t.PropertyId)).ToListAsync();
        var findings = await db.LegalRecords.AsNoTracking().Where(r => ids.Contains(r.PropertyId) && r.Status != "Withdrawn").Select(r => new { r.PropertyId, r.Finding }).ToListAsync();
        var files = await db.DocumentFiles.AsNoTracking().Where(f => ids.Contains(f.PropertyId) && f.Status != "Superseded" && f.Status != "Withdrawn").GroupBy(f => f.PropertyId).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Count);
        foreach (var p in properties)
        {
            (p.Status, p.Stage) = StatusRules.Of(projects.Where(x => x.PropertyIds.Contains(p.Id)).Select(x => StatusRules.StepsFor(x, p.Id)), Clock.Day);
            var (title, own) = (TitleChain.Analyse(p, titles.Where(t => t.PropertyId == p.Id)), findings.Where(f => f.PropertyId == p.Id).ToList());
            p.Risk = StatusRules.Risk(title.Observations, own.Any(f => f.Finding == "Open"), title.Chain.Count > 0 || own.Count > 0);
            p.Docs = files.GetValueOrDefault(p.Id).ToString();
        }
        return properties;
    }

    /// <summary>Puts on each request the project it started: its status, its manager and where it stands. The project's name goes only to those who may open it.</summary>
    public async Task<List<T>> Linked<T>(List<T> rows, Viewer viewer) where T : RequestRow
    {
        var ids = rows.Select(r => r.Id).ToList();
        var projects = await Projects().Where(p => ids.Contains(p.RequestId)).ToDictionaryAsync(p => p.RequestId);
        var types = await db.Services.AsNoTracking().ToDictionaryAsync(s => s.Name, s => s.ProjectType);
        foreach (var r in rows)
        {
            r.ProjectType = types.GetValueOrDefault(r.Service, "general");
            if (projects.GetValueOrDefault(r.Id) is not { } p) { r.CanStart = viewer.Admin && !r.Closed; continue; }
            var open = p.Steps.Where(s => s.Status != "Approved").OrderBy(s => s.Stage).ThenBy(s => s.Key, StringComparer.Ordinal).ToList();
            r.Status = open.Count == 0 ? "Completed" : p.Steps.Any(s => s.Status != "Not started") ? "In progress" : "Accepted";
            r.Assignee = p.Members.FirstOrDefault(m => m.Role == "Project manager")?.Name ?? r.Assignee;
            if (r is ServiceRequest service)
                (service.Stage, service.NextAction) = (open.Count == 0 ? "Completed" : string.Join(" / ", open.Where(s => s.Stage == open[0].Stage).Select(s => s.Title).Distinct()), "");
            if (viewer.Admin || p.Members.Any(m => m.Name == viewer.Name)) (r.ProjectId, r.Project) = (p.Id, p.Name);
        }
        return rows;
    }

    /// <summary>The open steps of the lowest stage, in each project that the viewer may open.</summary>
    public static List<OpenStep> Open(IEnumerable<Project> seen, string propertyId) => seen.Where(p => p.PropertyIds.Contains(propertyId)).SelectMany(p =>
    {
        var left = StatusRules.StepsFor(p, propertyId).Where(s => s.Status != "Approved").ToList();
        return left.Where(s => s.Stage == left[0].Stage).Select(s => new OpenStep(p.Id, p.Name, s.Title, s.Status, s.Assignee, s.DueOn, StatusRules.Overdue(s, Clock.Day)));
    }).ToList();

    public static List<object[]> ByStatus(IEnumerable<Project> seen)
    {
        var all = seen.SelectMany(p => p.Steps).ToList();
        return StatusRules.StepStates.Select(x => new object[] { x, all.Count(s => s.Status == x) }).ToList();
    }

    /// <summary>The latest of everything that is logged, newest first. Details of a project's steps are left out: those are on its page, for those who may read them.</summary>
    public async Task<List<Happening>> Activity(List<Project> seen, string? propertyId, int take)
    {
        var all = propertyId is null;
        var byId = seen.ToDictionary(p => p.Id);
        var names = await db.Properties.AsNoTracking().Where(p => all || p.Id == propertyId).ToDictionaryAsync(p => p.Id, p => p.Name);
        Happening Row(DateTime at, string actor, string action, string what, string id) => new(at, actor, action, what, id, "", "", names.GetValueOrDefault(id, ""));

        // For one property its steps are picked out afterwards, so the whole log of its projects is read.
        var inside = seen.Where(p => all || p.PropertyIds.Contains(propertyId!)).Select(p => p.Id).ToList();
        var log = db.ProjectLogs.AsNoTracking().Where(h => inside.Contains(h.ProjectId)).OrderByDescending(h => h.Seq);
        var rows = (await (all ? log.Take(take) : log).ToListAsync()).Select(h => (Log: h, Project: byId[h.ProjectId], Step: byId[h.ProjectId].Steps.FirstOrDefault(s => s.Key == h.Step)))
            .Where(x => all || x.Step?.PropertyId == propertyId || (x.Step is null && x.Log.Detail.StartsWith($"{propertyId} · ", StringComparison.Ordinal) && x.Log.Action.StartsWith("Property ", StringComparison.Ordinal)))
            .Select(x => new Happening(x.Log.At, x.Log.Actor, x.Log.Action, x.Step?.Title ?? "", x.Step?.PropertyId ?? "", x.Project.Id, x.Project.Name, names.GetValueOrDefault(x.Step?.PropertyId ?? "", ""))).ToList();

        rows.AddRange(from x in await (from h in db.TitleHistory.AsNoTracking() join t in db.TitleInstruments on h.InstrumentId equals t.Id where all || h.PropertyId == propertyId orderby h.Seq descending select new { h.At, h.Actor, h.Action, h.PropertyId, t.Type, t.Id }).Take(take).ToListAsync()
            select Row(x.At, x.Actor, x.Action, $"{x.Type} · {x.Id}", x.PropertyId));
        rows.AddRange(from x in await (from h in db.ReportHistory.AsNoTracking() join r in db.Reports on h.ReportId equals r.Id where all || r.PropertyId == propertyId orderby h.Seq descending select new { h.At, h.Actor, h.Action, r.PropertyId, r.Title }).Take(take).ToListAsync()
            select Row(x.At, x.Actor, x.Action, x.Title, x.PropertyId));
        rows.AddRange(from x in await (from h in db.FileEvents.AsNoTracking() join f in db.DocumentFiles on h.FileId equals f.Id where all || h.PropertyId == propertyId orderby h.Seq descending select new { h.At, h.Actor, h.Action, h.PropertyId, f.Name }).Take(take).ToListAsync()
            select Row(x.At, x.Actor, x.Action, x.Name, x.PropertyId));
        rows.AddRange(from x in await (from h in db.LegalEvents.AsNoTracking() join r in db.LegalRecords on h.RecordId equals r.Id where all || h.PropertyId == propertyId orderby h.Seq descending select new { h.At, h.Actor, h.Action, h.PropertyId, r.Type, r.Id }).Take(take).ToListAsync()
            select Row(x.At, x.Actor, x.Action, $"{x.Type} · {x.Id}", x.PropertyId));
        rows.AddRange(from x in await (from h in db.AssessmentEvents.AsNoTracking() join a in db.Assessments on h.AssessmentId equals a.Id where all || h.PropertyId == propertyId orderby h.Seq descending select new { h.At, h.Actor, h.Action, h.PropertyId, a.Kind, a.Id }).Take(take).ToListAsync()
            select Row(x.At, x.Actor, x.Action, $"{x.Kind} · {x.Id}", x.PropertyId));
        return rows.OrderByDescending(r => r.At).Take(take).ToList();
    }

    public static double Tenth(double v) => Math.Round(v, 1, MidpointRounding.AwayFromZero);

    /// <summary>Approved steps by name, with the days from the first start to the last approval.</summary>
    public async Task<List<Performance>> Approved(List<Project> seen)
    {
        var ids = seen.Select(p => p.Id).ToList();
        var log = (await db.ProjectLogs.AsNoTracking().Where(h => ids.Contains(h.ProjectId) && (h.Action == "Started" || h.Action == "Approved")).OrderBy(h => h.Seq).Select(h => new { h.ProjectId, h.Step, h.Action, h.At }).ToListAsync()).ToLookup(h => (h.ProjectId, h.Step));
        return seen.SelectMany(p => p.Steps).Where(s => s.Status == "Approved").GroupBy(s => s.Title).Select(g =>
        {
            var days = g.Select(s => log[(s.ProjectId, s.Key)].ToList()).Select(l => (From: l.FirstOrDefault(h => h.Action == "Started"), To: l.LastOrDefault(h => h.Action == "Approved")))
                .Where(x => x.From is not null && x.To is not null).Select(x => (x.To!.At - x.From!.At).TotalDays).ToList();
            return new Performance(g.Key, g.Count(), days.Count > 0 ? Tenth(days.Average()) : null);
        }).OrderByDescending(r => r.Approved).ThenBy(r => r.Step, StringComparer.Ordinal).ToList();
    }
}
