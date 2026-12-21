"""Brings a competition workbook (one sheet for each micro-market, one column for each project) into PropIntel's
competitor list, with each column as a dated survey. The workbook itself is not copied anywhere.

    python tools/import-competition.py "EAST - Competation data.xlsx" --out competitors.json
    python tools/import-competition.py "EAST - Competation data.xlsx" --post http://127.0.0.1:4000/api
    python tools/import-competition.py "EAST - Competation data.xlsx" --post http://127.0.0.1:5080/api --email admin@propintel.local

With --email the password is asked for. Columns named CG (the company's own proposal) and blank columns are left out.
Needs only Python 3.10 or later.
"""
import argparse, datetime, getpass, http.cookiejar, json, re, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}


def sheets(path):
    z = zipfile.ZipFile(path)
    shared = [] if "xl/sharedStrings.xml" not in z.namelist() else [
        "".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")) for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS)]
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    for s in ET.fromstring(z.read("xl/workbook.xml")).find("m:sheets", NS):
        target = rels[s.get(f"{{{NS['r']}}}id")].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        rows = {}
        for c in ET.fromstring(z.read(target)).iter(f"{{{NS['m']}}}c"):
            m = re.match(r"([A-Z]+)(\d+)", c.get("r"))
            col = 0
            for ch in m.group(1):
                col = col * 26 + ord(ch) - 64
            v, t = c.find("m:v", NS), c.get("t")
            if t == "inlineStr":
                val = "".join(x.text or "" for x in c.iter(f"{{{NS['m']}}}t"))
            elif v is None:
                continue
            else:
                val = shared[int(v.text)] if t == "s" else v.text
            rows.setdefault(int(m.group(2)), {})[col] = val
        yield s.get("name"), rows


def number(v):
    m = re.search(r"-?\d[\d,]*(?:\.\d+)?", str(v or "").replace("₹", ""))
    return float(m.group(0).replace(",", "")) if m else None


def day(v):
    n = number(v)
    if n and 30000 < n < 60000:
        return (datetime.date(1899, 12, 30) + datetime.timedelta(days=int(n))).isoformat()
    return ""


def kind(v):
    s = str(v or "").lower()
    if "plot" in s:
        return "Plot"
    villa = "villa" in s or "row" in s
    if villa and "apart" in s:
        return "Apartment and villa"
    if "row" in s:
        return "Row villa"
    return "Villa" if villa else "Apartment"


def stage(v):
    s = str(v or "").lower()
    for words, name in [(("ready",), "Ready"), (("complet",), "Completed"), (("yet to", "not start"), "Not started"), (("excavat",), "Excavation"),
                        (("basement", "footing", "foundation"), "Foundation"), (("slab", "floor"), "Structure"),
                        (("finish", "internal", "paint", "tiling", "external"), "Finishing"), (("under",), "Under development")]:
        if any(w in s for w in words):
            return name
    return ""


def read(path):
    items = []
    for name, rows in sheets(path):
        label = {str(r.get(1, "")).strip().lower().split("(")[0].strip(): n for n, r in rows.items() if r.get(1)}
        head = label.get("project")
        if not head:
            continue
        market = name.strip().title()
        get = lambda key, col: rows.get(label.get(key, -1), {}).get(col)
        resale = [n for k, n in label.items() if re.search(r"99 ?acres|magic ?bricks|no broker|common ?floor|housing", k)]
        for col, project in sorted(rows[head].items()):
            project = str(project).strip()
            if col == 1 or not project or project.upper().startswith("CG") or project == ".":
                continue
            survey = {
                "on": day(get("survey month", col)) or datetime.date.today().isoformat(),
                "launchedUnits": number(get("launched units", col)), "soldUnits": number(get("sold till date", col)),
                "enquiredSize": number(get("enquired size", col)), "launchPrice": number(get("launch price", col)),
                "quotedPrice": number(get("quoted base price", col)), "negotiatedPrice": number(get("rbp", col)),
                "variableCharges": number(get("variable charges", col)), "fixedCharges": number(get("fixed charges", col)),
                "parking": number(get("car parking", col)), "stage": stage(get("stage of construction", col)),
                "resale": "; ".join(f"{str(rows[n].get(1)).strip()}: {rows[n][col]}" for n in resale if rows[n].get(col)),
            }
            survey["gstAmount"] = number(get("variable gst", col))
            gst = number(get("gst", col))
            survey["gstPercent"] = round(gst * 100, 2) if gst is not None and gst < 1 else gst
            if survey["negotiatedPrice"] and survey["quotedPrice"] and survey["negotiatedPrice"] > survey["quotedPrice"]:
                survey["negotiatedPrice"] = None
            if survey["soldUnits"] and survey["launchedUnits"] and survey["soldUnits"] > survey["launchedUnits"]:
                survey["launchedUnits"] = None
            far = number(get("distance from site", col))
            items.append({
                "name": project, "developer": str(get("developer", col) or "").strip(), "microMarket": market, "type": kind(get("product typology", col)),
                "landAcres": number(get("land extent", col)), "totalUnits": number(get("total supply", col)), "configuration": str(get("configuration", col) or "").strip(),
                "unitSizes": str(get("unit size", col) or "").strip().replace("\n", " "), "floors": str(get("total floors", col) or "").strip(),
                "startOn": day(get("start date", col)), "possessionOn": day(get("possession", col)),
                "note": f"Imported from {path.split('/')[-1].split(chr(92))[-1]}, sheet {name}" + (f"; {far} km from the site surveyed then" if far else ""),
                "surveys": [{k: v for k, v in survey.items() if v not in (None, "")}],
            })
    return items


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("workbook")
    ap.add_argument("--out")
    ap.add_argument("--post", help="the API, e.g. http://127.0.0.1:4000/api")
    ap.add_argument("--email")
    a = ap.parse_args()
    items = read(a.workbook)
    print(f"{len(items)} projects read", file=sys.stderr)
    if a.out:
        json.dump(items, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if a.post:
        opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        send = lambda path, body: opener.open(urllib.request.Request(a.post + path, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}, method="POST"))
        if a.email:
            send("/login", {"email": a.email, "password": getpass.getpass("Password: ")})
        with send("/competitors/import", {"items": items}) as r:
            out = json.loads(r.read())
        print(f"{out['added']} projects added, {out['surveys']} surveys, {len(out['skipped'])} skipped", file=sys.stderr)
        for s in out["skipped"][:20]:
            print("  skipped:", s, file=sys.stderr)


if __name__ == "__main__":
    main()
