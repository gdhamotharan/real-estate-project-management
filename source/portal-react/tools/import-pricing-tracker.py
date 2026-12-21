"""
Brings the pricing team's tracker workbook (sheet DATA, and its Holidays sheet) into PropIntel's pricing desk.
Nothing is dropped quietly: every row is sent with the problems found in it, and rows that cannot be read are listed.
The workbook itself is not copied anywhere.

    python tools/import-pricing-tracker.py "Bangalore Pricing Tracker.xlsx" --out pricing.json
    python tools/import-pricing-tracker.py "Bangalore Pricing Tracker.xlsx" --post http://127.0.0.1:4000/api
    python tools/import-pricing-tracker.py "Bangalore Pricing Tracker.xlsx" --post http://127.0.0.1:5080/api --email admin@propintel.local

With --email the password is asked for. Dates are read as the workbook reads them (its DMYDATE rule): "13.11.24" or
"13.11.2024", or Excel date numbers; a request cell with several dates ("1.11.24/9.11.24") takes the latest one not after
the revert date; a revert cell with two dates takes the first, a query reply cell the last.
Each row's key is the land name and its first request date, so the same row is recognised when imported again.
Needs only Python 3.10 or later.
"""
import argparse, datetime, getpass, http.cookiejar, json, re, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
EPOCH = datetime.date(1899, 12, 30)


def sheets(path):
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        shared = ["".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")) for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    out = {}
    for s in ET.fromstring(z.read("xl/workbook.xml")).find("m:sheets", NS):
        target = rels[s.get(f"{{{NS['r']}}}id")].lstrip("/")
        x = ET.fromstring(z.read(target if target.startswith("xl/") else "xl/" + target))
        rows = {}
        for c in x.iter(f"{{{NS['m']}}}c"):
            m = re.match(r"([A-Z]+)(\d+)$", c.get("r"))
            v = c.find("m:v", NS)
            if v is None:
                val = "".join(t.text or "" for t in c.iter(f"{{{NS['m']}}}t"))
            else:
                val = shared[int(v.text)] if c.get("t") == "s" else v.text
            if val not in (None, ""):
                rows.setdefault(int(m.group(2)), {})[m.group(1)] = val
        out[s.get("name")] = rows
    return out


def is_number(v):
    try: float(v); return True
    except (TypeError, ValueError): return False


def serial(v):
    return (EPOCH + datetime.timedelta(days=int(float(v)))).isoformat()


def dmy(t):
    """The workbook's DMYDATE: a serial, or day.month.year with a 2- or 4-digit year."""
    if t is None or str(t).strip() == "": return ""
    if is_number(t): return serial(t) if 20000 < float(t) < 80000 else None
    m = re.match(r"^\s*(0?[1-9]|[12]\d|3[01])\.(0?[1-9]|1[0-2])\.(\d{2}|\d{4})\s*$", str(t))
    if not m: return None
    y = int(m.group(3)); y = 2000 + y % 100 if y < 100 else y
    try: return datetime.date(y, int(m.group(2)), int(m.group(1))).isoformat()
    except ValueError: return None


def coordinates(text):
    t = str(text or "").strip()
    if not t: return "", ""
    m = re.match(r"^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$", t)
    if m: return f"{m.group(1)},{m.group(2)}", ""
    parts = re.findall(r"(\d{1,3})\s*°\s*(\d{1,2})\s*'\s*([\d.]+)\s*\"?\s*([NSEW])", t)
    if len(parts) == 2:
        def dec(d, mi, s, h): v = int(d) + int(mi) / 60 + float(s) / 3600; return -v if h in "SW" else v
        lat, lng = (dec(*parts[0]), dec(*parts[1])) if parts[0][3] in "NS" else (dec(*parts[1]), dec(*parts[0]))
        return f"{lat:.6f},{lng:.6f}", ""
    if re.match(r"^https?://", t): return "", f"Only a map link, not coordinates: {t}"
    return "", f"Coordinates not read: {t}"


def extent_acres(t):
    """Acres from "4", "4 Acres", "3 Acres 21 gunts" (40 guntas an acre) or "7020 Sqft" (43,560 sq ft an acre); None if not read."""
    t = str(t or "").strip().lower()
    if not t: return None
    if is_number(t): return float(t)
    m = re.match(r"^(\d+(?:\.\d+)?)\s*(?:acres?|ac)\b\.?\s*(?:(\d+(?:\.\d+)?)\s*(?:guntas?|gunts?|g)\b)?\s*$", t)
    if m: return round(float(m.group(1)) + (float(m.group(2)) / 40 if m.group(2) else 0), 4)
    m = re.match(r"^(\d+(?:\.\d+)?)\s*(?:sq\.?\s*ft|sqft|sft)\s*$", t)
    if m: return round(float(m.group(1)) / 43560, 4)
    return None


def price_of(t):
    """A single price, also written "₹ 5500/Sqft"; None when the cell holds several prices or words to be read by a person."""
    t = str(t or "").strip()
    if not t: return None
    if is_number(t): return float(t)
    m = re.match(r"^₹?\s*(\d+(?:\.\d+)?)\s*(?:/\s*(?:sq\.?\s*ft|sqft|sft|psft))?\s*$", t, re.I)
    return float(m.group(1)) if m else None


def read(path):
    book = sheets(path)
    data, report, items, seen = book.get("DATA", {}), [], [], {}
    head = data.get(1, {})
    expect = {"B": "LAND", "C": "EXTENT", "D": "ROAD WIDTH", "E": "TYPE OF DEAL", "F": "CO-ORDINATES", "G": "PROPOSED PRODUCT", "H": "RECOMMENDED 1st YEAR BASE PRICE", "I": "LAND HEADS", "J": "STATUS", "K": "INCHARGE", "L": "COMMENTS", "M": "REQUEST RECEIVED DATE", "N": "DATE OF REVERT", "O": "RECOMMENDATION", "P": "QUERY REPLY DATE"}
    for col, name in expect.items():
        if str(head.get(col, "")).strip().upper() != name.upper():
            sys.exit(f"Sheet DATA column {col} should be '{name}', found '{head.get(col, '')}'. The layout has changed; nothing was imported.")
    for n in sorted(k for k in data if k > 1):
        r = {k: str(v).strip() for k, v in data[n].items()}
        land = r.get("B", "")
        if not land:
            if any(r.get(c) for c in "CDEFGHIJKLMNOP"): report.append(f"DATA row {n}: no land name; not imported")
            continue
        problems = []
        # Request date(s): the latest one not after the revert date.
        revert_raw = r.get("N", ""); revert = dmy(revert_raw.split("/")[0]) if revert_raw else ""
        if revert is None: problems.append(f"Revert date not read: {revert_raw}"); revert = ""
        req_raw = r.get("M", ""); reqs = [d for d in (dmy(p) for p in req_raw.split("/")) if d] if req_raw else []
        if req_raw and not reqs: problems.append(f"Request date not read: {req_raw}")
        fit = [d for d in reqs if not revert or d <= revert]
        received = max(fit) if fit else (min(reqs) if reqs else "")
        if not req_raw: problems.append("No request date")
        q_raw = r.get("P", ""); q = dmy(q_raw.split("/")[-1]) if q_raw else ""
        if q is None:
            # The workbook's own formulas leave these rows without an evaluator; the name is kept, not guessed into a field.
            problems.append(f"Query reply date column holds '{q_raw}', not a date" if re.match(r"^[A-Za-z .]+$", q_raw) else f"Query reply date not read: {q_raw}"); q = ""
        coords, cp = coordinates(r.get("F")); cp and problems.append(cp)
        price_raw = r.get("H", ""); price = price_of(price_raw)
        if price_raw and price is None: problems.append(f"Price to be read by a person: {price_raw}")
        ext_raw = r.get("C", ""); extent = extent_acres(ext_raw)
        if ext_raw and extent is None: problems.append(f"Extent not read: {ext_raw}")
        visit = r.get("J", "").strip().title()
        if visit and visit not in ("Visited", "Not Visited"): problems.append(f"Visit status not recognised: {r.get('J')}")
        visit = {"Visited": "Visited", "Not Visited": "Not visited"}.get(visit, "Not specified")
        first = (reqs[0] if reqs else req_raw) or "no-date"
        key = f"{re.sub(r'\\s+', ' ', land).lower()}|{first}"
        seen[key] = seen.get(key, 0) + 1
        if seen[key] > 1: key += f"#{seen[key]}"
        items.append({
            "importKey": key, "source": f"Bangalore Pricing Tracker, DATA row {n}",
            "land": land, "location": r.get("F", "") if not coords else "", "coordinates": coords,
            "extentAcres": extent, "extentText": ext_raw, "roadWidth": r.get("D", ""), "dealType": r.get("E", ""),
            "product": r.get("G", ""), "price": price, "priceText": price_raw if price is None else "", "landHead": r.get("I", ""), "visitStatus": visit,
            "evaluator": r.get("K", "").title(), "comments": r.get("L", ""), "receivedOn": received, "revertOn": revert,
            "queryReplyOn": q, "recommendation": r.get("O", "").strip().upper(), "problems": problems,
            "raw": {k: r.get(k, "") for k in "BCDEFGHIJKLMNOP"},
        })
    # The workbook's non-working days are its column F: the named holidays (columns A and B) and every second Saturday
    # of the month (column D). They are brought in as they are, so the calendar stays data that can be changed.
    holidays, named = [], {}
    sheet = book.get("Holidays", {})
    for n in sorted(k for k in sheet if k > 1):
        if is_number(sheet[n].get("A")): named[serial(sheet[n]["A"])] = str(sheet[n].get("B", "Holiday")).strip()
    for n in sorted(k for k in sheet if k > 1):
        if is_number(sheet[n].get("F")):
            day = serial(sheet[n]["F"]); holidays.append({"day": day, "name": named.get(day, "Second Saturday")})
    if not holidays: holidays = [{"day": d, "name": nm} for d, nm in sorted(named.items())]
    other = [s for s in book if s not in ("DATA", "Holidays")]
    report.append(f"Sheets read: DATA ({len(items)} parcels), Holidays ({len(holidays)}). Worked-out sheets not imported (the app works them out): {', '.join(other)}")
    return {"items": items, "holidays": holidays}, report


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("workbook"); a.add_argument("--out"); a.add_argument("--post"); a.add_argument("--email")
    a = a.parse_args()
    body, report = read(a.workbook)
    print(f"{len(body['items'])} parcels read, {sum(1 for i in body['items'] if i['problems'])} with problems listed")
    for line in report: print(" ", line)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f: json.dump(body, f, ensure_ascii=False, indent=1)
    if a.post:
        opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        send = lambda path, data: opener.open(urllib.request.Request(a.post + path, data=json.dumps(data).encode(), headers={"Content-Type": "application/json"}, method="POST"))
        if a.email: send("/login", {"email": a.email, "password": getpass.getpass("Password: ")})
        result = json.loads(send("/pricing-desk/import", body).read())
        print(json.dumps({k: v if not isinstance(v, list) else len(v) for k, v in result.items()}))
        for k in ("conflicts", "refused"):
            for line in result.get(k, []): print(f"  {k}: {line}")


if __name__ == "__main__":
    main()
