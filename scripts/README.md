# Feldenkrais Archive — Database Setup Guide

## What you'll need
- A [Supabase](https://supabase.com) account (free tier is fine to start)
- Python 3.10+
- `Amherst_Lessons_final.xlsx` (your existing spreadsheet)
- The 17 Amherst PDF transcripts

---

## Step 1 — Create a Supabase project

1. Go to [app.supabase.com](https://app.supabase.com) → **New project**
2. Choose a name (e.g. `feldenkrais-archive`), pick a region close to you, set a strong database password — save it somewhere safe
3. Wait ~2 minutes for the project to provision

---

## Step 2 — Run the schema migration

1. In the Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **New query**
3. Open `01_schema.sql`, copy the entire contents, paste into the editor
4. Click **Run** (or Ctrl+Enter)
5. You should see `Success. No rows returned` — all tables, indexes, and RLS policies are now created

---

## Step 3 — Get your API keys

In the Supabase dashboard go to **Project Settings → API**:

| Key | Where to use |
|---|---|
| `Project URL` | `SUPABASE_URL` in .env |
| `service_role` secret key | `SUPABASE_SERVICE_KEY` in .env — keep this private, never expose in browser |
| `anon` public key | Your frontend app |

Create a `.env` file in the same folder as the scripts:

```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGci...your-service-role-key
```

---

## Step 4 — Install Python dependencies

```bash
pip install openpyxl supabase python-dotenv pdfplumber
```

---

## Step 5 — Migrate spreadsheet data

Place `Amherst_Lessons_final.xlsx` in the same folder as the scripts, then run:

```bash
python 02_migrate.py
```

This inserts all data from the spreadsheet into Supabase:
- 17 volumes, ~394 sessions, ~185 ATM lessons, ~166 talks
- 484 TOC entries, 567 Sussex lessons, 119 AH ATM links, 62 AY ATM links, 550 AY sources

The script is **idempotent** — you can run it again safely after making changes to the spreadsheet.

Expected output:
```
── amherst_volume ──
  ✓  amherst_volume: 17 rows
── amherst_session ──
  ✓  amherst_session: 394 rows
...
✅  Migration complete.
```

---

## Step 6 — Upload PDFs to Supabase Storage

1. In the Supabase dashboard go to **Storage** (left sidebar)
2. Click **New bucket** → name it `amherst-pdfs` → set to **Private** (access via signed URLs only)
3. Upload all 17 PDFs keeping the original filenames:
   ```
   IFF_Amherst-Training-Transcript_1980-Week-1.pdf
   IFF_Amherst-Training-Transcript_1980-Week-2.pdf
   ...
   IFF_Amherst-Training-Transcript_1981-Week-9.pdf
   ```
4. Create a second bucket `sussex-recordings` for the Sussex audio files (Private)

---

## Step 7 — Import transcripts

Create a folder called `pdfs/` and place your 17 PDFs inside it, then run:

```bash
python 03_import_transcripts.py --pdf-dir ./pdfs
```

To process a single volume (useful for testing or re-importing):
```bash
python 03_import_transcripts.py --pdf-dir ./pdfs --volume 1
```

This extracts text from each PDF, matches each session title to its page range, and stores the transcript text in the `amherst_transcript` table alongside `page_start` and `page_end` for PDF viewer navigation.

---

## Step 8 — Verify in Supabase

Go to **Table Editor** and check:
- `amherst_session` — should have ~394 rows
- `amherst_transcript` — should have ~394 rows after import
- `sussex_lesson` — should have 567 rows
- Run a quick full-text search in the SQL editor:

```sql
select id, title, type
from amherst_session
where search_vector @@ to_tsquery('english', 'rolling & pelvis')
order by session_date;
```

---

## Step 9 — Enable Auth

In the Supabase dashboard go to **Authentication → Providers**:
- **Email** is on by default — configure confirm email settings
- Enable any OAuth providers you want (Google is simplest)

Go to **Authentication → URL Configuration** and set:
- Site URL: your app's URL (or `http://localhost:3000` for development)
- Redirect URLs: add `http://localhost:3000/**` for local dev

---

## Project structure

```
feldenkrais-archive/
├── .env                          ← API keys (never commit this)
├── 01_schema.sql                 ← Run once in Supabase SQL Editor
├── 02_migrate.py                 ← Run to seed from xlsx
├── 03_import_transcripts.py      ← Run to extract PDF text
├── Amherst_Lessons_final.xlsx    ← Source spreadsheet
└── pdfs/
    ├── IFF_Amherst-Training-Transcript_1980-Week-1.pdf
    └── ...
```

---

## Useful Supabase queries

```sql
-- Full-text search across sessions and transcripts
select s.id, s.title, s.type, s.session_date,
       ts_rank(s.search_vector, q) as rank
from amherst_session s,
     to_tsquery('english', 'eyes & movements') q
where s.search_vector @@ q
order by rank desc;

-- Search transcript body text
select s.title, t.page_start, t.page_end,
       ts_headline('english', t.content, q, 'MaxWords=30, MinWords=15') as excerpt
from amherst_transcript t
join amherst_session s on s.id = t.session_id,
     to_tsquery('english', 'rolling & pelvis') q
where t.content_search @@ q;

-- All Sussex lessons linked to an Amherst session
select sl.name, sl.teacher, sl.duration, sl.topic,
       s.title as amherst_title, s.session_date
from sussex_lesson sl
join amherst_session s on s.id = sl.amherst_session_id
where sl.amherst_session_id is not null
order by sl.year, sl.segment;
```
