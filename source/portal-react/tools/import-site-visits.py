"""
Brings the site visits from the pricing team's tracker workbook (its visit sheets "21.11. Visits" and "1") into
LandIntel. Each row is matched to a land by name (and extent when names repeat); a row imported before is skipped;
rows whose land is not found are listed, never dropped quietly. The workbook itself is not copied anywhere.

    python tools/import-site-visits.py "Bangalore Pricing Tracker.xlsx" --out visits.json
    python tools/import-site-visits.py "Bangalore Pricing Tracker.xlsx" --post http://127.0.0.1:4300/api
    python tools/import-site-visits.py "Bangalore Pricing Tracker.xlsx" --post http://127.0.0.1:5080/api --email admin@propintel.local

With --email the password is asked for. Import the pricing tracker first (tools/import-pricing-tracker.py): visits are
matched to the lands it made. Needs only Python 3.10 or later.
"""
import argparse, getpass, http.cookiejar, json, os, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module

tracker = import_module("import-pricing-tracker")
SHEETS = ["21.11. Visits", "1"]
# The visit sheets' columns: B land, C extent, H visit status, I comments, M status (CRITICAL), N team member.
COLUMNS = {"land": "B", "extent": "C", "status": "H", "comments": "I", "flag": "M", "team": "N"}


def read(path):
    books, items, report = tracker.sheets(path), [], []
    for name in SHEETS:
        rows = books.get(name)
        if rows is None: report.append(f"sheet {name!r} not found"); continue
        header = min(rows)
        for n in sorted(rows):
            if n == header: continue
            r = rows[n]
            if not str(r.get("B", "")).strip(): continue
            items.append({"sheet": name, "row": str(n), **{k: str(r.get(c, "")).strip() for k, c in COLUMNS.items()}})
    return {"items": items}, report


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("workbook"); a.add_argument("--out"); a.add_argument("--post"); a.add_argument("--email")
    a = a.parse_args()
    body, report = read(a.workbook)
    print(f"{len(body['items'])} visit rows read from {', '.join(SHEETS)}")
    for line in report: print(" ", line)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f: json.dump(body, f, ensure_ascii=False, indent=1)
    if a.post:
        opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        send = lambda path, data: opener.open(urllib.request.Request(a.post + path, data=json.dumps(data).encode(), headers={"Content-Type": "application/json"}, method="POST"))
        if a.email: send("/login", {"email": a.email, "password": getpass.getpass("Password: ")})
        result = json.loads(send("/site-visits/import", body).read())
        print(f"added {result['added']}, already imported {result['unchanged']}, land not found {len(result['unmatched'])}")
        for u in result["unmatched"]: print(f"  not found: {u['sheet']} row {u['row']}: {u['land']}")


if __name__ == "__main__":
    main()
