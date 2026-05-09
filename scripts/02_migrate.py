"""
Feldenkrais Archive — Data Migration
Reads Amherst_Lessons_final.xlsx and inserts into Supabase.

Requirements:
    pip install openpyxl supabase python-dotenv

Usage:
    1. Create a .env file:
           SUPABASE_URL=https://your-project.supabase.co
           SUPABASE_SERVICE_KEY=your-service-role-key

    2. Place Amherst_Lessons_final.xlsx in the same folder as this script.

    3. Run:  python 02_migrate.py
"""

import os, datetime
from openpyxl import load_workbook
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()
sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])
wb = load_workbook("Amherst_Lessons_final.xlsx", read_only=True, data_only=True)

# ── helpers ───────────────────────────────────────────────────────────────────

def rows(sheet_name):
    ws = wb[sheet_name]
    headers = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
    for row in ws.iter_rows(min_row=2, values_only=True):
        yield dict(zip(headers, row))

def to_date(val):
    if val is None:
        return None
    if isinstance(val, (datetime.date, datetime.datetime)):
        return val.strftime("%Y-%m-%d")
    s = str(val).strip()
    for fmt in ("%d %b %Y", "%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%d %B %Y"):
        try:
            return datetime.datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None

def clean(val):
    if val is None:
        return None
    s = str(val).strip()
    return s if s else None

def upsert_batch(table, data, conflict_col, batch=50):
    if not data:
        return
    # Delete first so re-runs are clean for int pk tables
    sb.table(table).delete().neq("id", -1).execute()
    for i in range(0, len(data), batch):
        sb.table(table).insert(data[i:i+batch]).execute()
    print(f"  v  {table}: {len(data)} rows")

def upsert_text_pk(table, data, conflict_col, batch=50):
    """For tables with text PKs (no delete needed — upsert handles it)."""
    if not data:
        return
    for i in range(0, len(data), batch):
        sb.table(table).upsert(data[i:i+batch], on_conflict=conflict_col).execute()
    print(f"  v  {table}: {len(data)} rows")

# ── 1. amherst_volume ─────────────────────────────────────────────────────────
print("\n-- amherst_volume --")
volumes_seen = {}
for r in rows("All Sessions"):
    vid = r.get("Volume Id")
    if vid and vid not in volumes_seen:
        volumes_seen[int(vid)] = r.get("Volume Title")

upsert_batch("amherst_volume", [
    {"id": vid, "volume_number": vid, "title": title}
    for vid, title in sorted(volumes_seen.items())
], "id")

# ── 2. amherst_session — id from xlsx Session ID column ───────────────────────
print("\n-- amherst_session --")
sessions = []
for r in rows("All Sessions"):
    if not r.get("Session ID"): continue
    sessions.append({
        "id":           int(r["Session ID"]),
        "volume_id":    int(r["Volume Id"]) if r.get("Volume Id") else None,
        "volume_title": clean(r.get("Volume Title")),
        "session_date": to_date(r.get("Date")),
        "session_part": clean(r.get("Session")),
        "type":         clean(r.get("Type")),
        "title":        clean(r.get("Title")),
        "key_content":  clean(r.get("Key Content")),
    })
upsert_batch("amherst_session", sessions, "id")

# ── 3. atm_lesson — id = sequential row number ────────────────────────────────
print("\n-- atm_lesson --")
atm_rows = []
for i, r in enumerate(rows("ATM Lessons"), start=1):
    if not r.get("Volume Id"): continue
    sid = r.get("Session ID")
    atm_rows.append({
        "id":            i,
        "session_id":    int(sid) if sid else None,
        "volume_id":     int(r["Volume Id"]) if r.get("Volume Id") else None,
        "atm_number":    int(r["#"]) if r.get("#") else None,
        "title":         clean(r.get("Title")),
        "position":      clean(r.get("Position")),
        "key_movements": clean(r.get("Key Movements / Instructions")),
        "themes":        clean(r.get("Themes")),
    })
upsert_batch("atm_lesson", atm_rows, "id")

# ── 4. talk — id = sequential row number ──────────────────────────────────────
print("\n-- talk --")
talk_rows = []
for i, r in enumerate(rows("Talks & Concepts"), start=1):
    if not r.get("Volume Id"): continue
    sid = r.get("Session ID")
    talk_rows.append({
        "id":             i,
        "session_id":     int(sid) if sid else None,
        "volume_id":      int(r["Volume Id"]) if r.get("Volume Id") else None,
        "talk_date":      to_date(r.get("Date")),
        "title":          clean(r.get("Title")),
        "core_idea":      clean(r.get("Core Idea")),
        "notable_quotes": clean(r.get("Notable Quotes / Examples")),
    })
upsert_batch("talk", talk_rows, "id")

# ── 5. toc_entry — id = csv_topic_id (already unique per CSV) ─────────────────
print("\n-- toc_entry --")
toc_rows = []
for i, r in enumerate(rows("TOC"), start=1):
    csv_id = r.get("Topic ID (CSV)")
    sid = r.get("Session ID")
    toc_rows.append({
        "id":           int(csv_id) if csv_id else i,
        "session_id":   int(sid) if sid else None,
        "volume_id":    clean(r.get("Volume ID")),
        "volume":       clean(r.get("Volume")),
        "record_date":  to_date(r.get("Date")),
        "title":        clean(r.get("Title")),
        "notes":        clean(r.get("Notes")),
        "csv_topic_id": int(csv_id) if csv_id else None,
    })
upsert_batch("toc_entry", toc_rows, "id")

# ── 6. ay_source — text pk ────────────────────────────────────────────────────
print("\n-- ay_source --")
ay_src = []
for r in rows("Other Feldenkrais ATM sources"):
    if not r.get("Source ID"): continue
    ay_src.append({
        "id":        clean(r["Source ID"]),
        "source":    clean(r.get("Source")),
        "atm_title": clean(r.get("ATM Title")),
    })
upsert_text_pk("ay_source", ay_src, "id")

# ── 7. sussex_lesson — text pk (S9-001 etc.) ──────────────────────────────────
print("\n-- sussex_lesson --")
sx_rows = []
for r in rows("Sussex 9"):
    if not r.get("Name"): continue
    sid = r.get("Amherst Session ID")
    sx_rows.append({
        "name":               clean(r["Name"]),
        "year":               int(r["Year"]) if r.get("Year") else None,
        "segment":            int(r["Segment"]) if r.get("Segment") else None,
        "teacher":            clean(r.get("Teacher")),
        "type":               clean(r.get("Type")),
        "tag":                clean(r.get("Tag")),
        "topic":              clean(r.get("Topic")),
        "duration":           clean(r.get("Duration")),
        "amherst_session_id": int(sid) if sid else None,
    })
upsert_text_pk("sussex_lesson", sx_rows, "name")

# ── 8. ah_sussex_atm — id = sequential row number ────────────────────────────
print("\n-- ah_sussex_atm --")
ah_rows = []
for i, r in enumerate(rows("AH Sussex ATMs"), start=1):
    if not r.get("Name"): continue
    sid = r.get("Amherst Session ID")
    ah_rows.append({
        "id":                 i,
        "sussex_name":        clean(r["Name"]),
        "amherst_session_id": int(sid) if sid else None,
        "ah_title":           clean(r.get("AH Title")),
        "ah_date":            to_date(r.get("AH Date")),
    })
upsert_batch("ah_sussex_atm", ah_rows, "id")

# ── 9. ay_sussex_atm — id = sequential row number ────────────────────────────
print("\n-- ay_sussex_atm --")
ay_rows = []
for i, r in enumerate(rows("AY Sussex ATMs"), start=1):
    if not r.get("Name"): continue
    ay_rows.append({
        "id":           i,
        "sussex_name":  clean(r["Name"]),
        "ay_source_id": clean(r.get("Source ID")),
        "sussex_title": clean(r.get("Sussex Title")),
        "ay_title":     clean(r.get("AY Title")),
        "year":         int(r["Year"]) if r.get("Year") else None,
        "segment":      int(r["Segment"]) if r.get("Segment") else None,
    })
upsert_batch("ay_sussex_atm", ay_rows, "id")

print("\nMigration complete.")
print("Next: upload PDFs to Storage bucket 'amherst-pdfs' then run 03_import_transcripts.py")
