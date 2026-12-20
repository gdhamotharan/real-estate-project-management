using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services.Plan;

/// <summary>
/// Site visits from the field app. A visit is made on the phone, kept there until there is signal, and sent once: its id
/// is made on the phone, so sending it again changes nothing. Photos follow one at a time, each checked against the
/// fingerprint (SHA-256) taken when the photo was made. The mock API keeps the same rules in server/plan/field.js.
/// </summary>
public static partial class PlanField
{
    public const int SiteRadius = 500;
    public static readonly string[] Hazards = ["HT line", "Lake or lake buffer", "Drain or nala", "Quarry", "Dumping ground", "Planned road (CDP, PRR)", "Structure on the land", "Encroachment", "No road access"];
    public static readonly string[] AccessTypes = ["Tar road", "Concrete road", "Gravel road", "Mud road", "Cart track", "No access"];
    [GeneratedRegex("^[A-Za-z0-9-]{8,60}$")] public static partial Regex IdPattern();
    [GeneratedRegex("^[0-9a-f]{64}$")] private static partial Regex HashPattern();

    /// <summary>Metres between two points on the earth.</summary>
    public static int Distance(double[] a, double[] b)
    {
        double r = Math.PI / 180, h = Math.Pow(Math.Sin((b[0] - a[0]) * r / 2), 2) + Math.Cos(a[0] * r) * Math.Cos(b[0] * r) * Math.Pow(Math.Sin((b[1] - a[1]) * r / 2), 2);
        return (int)Math.Round(2 * 6371008.8 * Math.Asin(Math.Sqrt(h)));
    }
    /// <summary>Where a parcel is: its recorded location, or the middle of its boundary.</summary>
    public static double[]? PinOf(Parcel? p)
    {
        if (p is null) return null;
        var parts = p.Location.Split(',');
        if (parts.Length == 2 && double.TryParse(parts[0], NumberStyles.Float, CultureInfo.InvariantCulture, out var lat) && double.TryParse(parts[1], NumberStyles.Float, CultureInfo.InvariantCulture, out var lng)) return [lat, lng];
        return p.Boundary.Count > 0 ? [p.Boundary.Average(q => q[0]), p.Boundary.Average(q => q[1])] : null;
    }

    private static JsonElement Get(JsonElement e, string key) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(key, out var v) ? v : default;
    private static string Text(JsonElement e, string key, int max)
    {
        var v = Get(e, key); var s = v.ValueKind == JsonValueKind.String ? (v.GetString() ?? "").Trim() : "";
        return s.Length > max ? s[..max] : s;
    }
    /// <summary>A number; null when not given; NaN when it is not a number.</summary>
    private static double? Num(JsonElement e, string key)
    {
        var v = Get(e, key);
        return v.ValueKind switch
        {
            JsonValueKind.Number => v.GetDouble(), JsonValueKind.Null or JsonValueKind.Undefined => null,
            JsonValueKind.String when (v.GetString() ?? "").Trim().Length == 0 => null,
            JsonValueKind.String => double.TryParse(v.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? d : double.NaN,
            _ => double.NaN,
        };
    }
    private static string When(JsonElement e, string key) => DateTimeOffset.TryParse(Text(e, key, 40), CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var t) ? t.UtcDateTime.ToString("yyyy-MM-ddTHH:mm:ss.fffZ", CultureInfo.InvariantCulture) : "";
    private static double[]? Point(double? lat, double? lng) => lat is { } a && lng is { } b && double.IsFinite(a) && double.IsFinite(b) && Math.Abs(a) <= 90 && Math.Abs(b) <= 180 ? [a, b] : null;

    /// <summary>A visit as the phone sent it, checked; or the reason it cannot be kept.</summary>
    public static (Visit? Visit, string Error) ReadVisit(JsonElement body, Parcel? parcel, int radius, DateTime now)
    {
        var id = Text(body, "id", 60);
        if (!IdPattern().IsMatch(id)) return (null, "The visit has no id from the phone");
        var inn = Get(body, "checkIn"); var at = When(inn, "at");
        if (at.Length == 0) return (null, "Check in on the site first");
        if (DateTime.Parse(at, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal) > now.AddMinutes(10)) return (null, "The check-in time is in the future: check the phone's clock");
        if (Point(Num(inn, "lat"), Num(inn, "lng")) is not { } spot) return (null, "The check-in has no position");
        var pin = PinOf(parcel); int? away = pin is null ? null : Distance(spot, pin); var outside = away > radius;
        var reason = Text(inn, "reason", 300);
        if (outside && reason.Length == 0) return (null, $"The check-in is {away} m from the parcel: give the reason");
        var outNode = Get(body, "checkOut"); var outAt = When(outNode, "at");
        if (outAt.Length > 0 && string.CompareOrdinal(outAt, at) < 0) return (null, "The check-out is before the check-in");
        var f = Get(body, "form"); var width = Num(f, "roadWidth");
        if (width is double w && (double.IsNaN(w) || w < 0 || w > 200)) return (null, "Enter the road width in metres");
        var access = Text(f, "access", 40);
        if (access.Length > 0 && !AccessTypes.Contains(access)) return (null, "Choose the kind of access");
        var boundary = new List<double[]>();
        if (Get(body, "boundary") is { ValueKind: JsonValueKind.Array } list)
            foreach (var q in list.EnumerateArray())
            {
                double? Coord(int i) => q.ValueKind == JsonValueKind.Array && q.GetArrayLength() > i && q[i].ValueKind == JsonValueKind.Number ? q[i].GetDouble() : null;
                if (Point(Coord(0), Coord(1)) is not { } corner) return (null, "The walked boundary needs three to 500 corners");
                boundary.Add(corner);
            }
        if (boundary.Count is > 0 and < 3 || boundary.Count > 500) return (null, "The walked boundary needs three to 500 corners");
        var photos = new List<VisitPhoto>();
        if (Get(body, "photos") is { ValueKind: JsonValueKind.Array } shots)
            foreach (var x in shots.EnumerateArray().Take(40))
            {
                var photo = new VisitPhoto { Id = Text(x, "id", 60), Label = Text(x, "label", 100), At = When(x, "at"), Position = Point(Num(x, "lat"), Num(x, "lng")), Accuracy = Finite(Num(x, "accuracy")), Heading = Finite(Num(x, "heading")), Hash = Text(x, "hash", 64).ToLowerInvariant(), Size = Finite(Num(x, "size")) };
                if (!IdPattern().IsMatch(photo.Id) || photo.Label.Length == 0 || photo.At.Length == 0 || !HashPattern().IsMatch(photo.Hash)) return (null, "Each photo needs its id, label, time and fingerprint");
                photos.Add(photo);
            }
        var hazards = Get(f, "hazards") is { ValueKind: JsonValueKind.Array } hs ? hs.EnumerateArray().Where(h => h.ValueKind == JsonValueKind.String).Select(h => h.GetString()!).Where(Hazards.Contains).Distinct().ToList() : [];
        var outPos = Point(Num(outNode, "lat"), Num(outNode, "lng"));
        var device = Text(body, "device", 200);
        return (new Visit
        {
            Id = id, CheckIn = new CheckIn { At = at, Position = spot, Accuracy = Finite(Num(inn, "accuracy")), Distance = away, Outside = outside, Reason = reason, MockLocation = Get(inn, "mockLocation").ValueKind == JsonValueKind.True },
            CheckOut = outAt.Length > 0 ? new CheckOut { At = outAt, Position = outPos } : null,
            Form = new VisitForm { RoadWidth = width, Access = access, Hazards = hazards, Observations = Text(f, "observations", 4000) },
            Boundary = boundary, BoundaryArea = PlanExtra.Area(boundary), Photos = photos, Device = device,
        }, "");
    }
    private static double? Finite(double? v) => v is double d && double.IsFinite(d) ? d : null;

    /// <summary>How complete a visit is, out of 100, and what is missing.</summary>
    public static Completeness CompletenessOf(Visit v, List<string> required)
    {
        var taken = v.Photos.Select(p => p.Label).ToHashSet(); var missing = required.Where(r => !taken.Contains(r)).ToList();
        (string Name, int Weight, double Done)[] parts =
        [
            ("Checked in", 15, 1), ("Required photos", 45, required.Count > 0 ? (double)(required.Count - missing.Count) / required.Count : 1),
            ("Boundary walked", 15, v.Boundary.Count >= 3 ? 1 : 0), ("Road and access", 15, (v.Form.RoadWidth is null ? 0 : 0.5) + (v.Form.Access.Length > 0 ? 0.5 : 0)),
            ("Checked out", 10, v.CheckOut is null ? 0 : 1),
        ];
        return new Completeness
        {
            Score = (int)Math.Round(parts.Sum(p => p.Weight * p.Done)),
            Missing = [.. missing.Select(m => $"Photo: {m}"), .. parts.Where(p => p.Done < 1 && p.Name != "Required photos").Select(p => p.Name)],
        };
    }
}
