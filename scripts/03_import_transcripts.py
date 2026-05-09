"""
Feldenkrais Archive — Transcript Import
Extracts text from Amherst PDFs and populates amherst_transcript.

Requirements:
    pip install pdfplumber supabase python-dotenv

Usage:
    python 03_import_transcripts.py --pdf-dir ./pdfs
    python 03_import_transcripts.py --pdf-dir ./pdfs --volume 1
"""

import os, re, argparse
from pathlib import Path
import pdfplumber
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()
sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])

FILENAME_TO_VOLUME = {
    "1980-Week-1": 1,  "1980-Week-2": 2,  "1980-Week-3": 3,  "1980-Week-4": 4,
    "1980-Week-5": 5,  "1980-Week-6": 6,  "1980-Week-7": 7,  "1980-Week-8": 8,
    "1981-Week-1": 9,  "1981-Week-2": 10, "1981-Week-3": 11, "1981-Week-4": 12,
    "1981-Week-5": 13, "1981-Week-6": 14, "1981-Week-7": 15, "1981-Week-8": 16,
    "1981-Week-9": 17,
}

# ── text normalisation ────────────────────────────────────────────────────────

def norm(s):
    if not s: return ""
    s = s.lower()
    s = re.sub(r'[^a-z0-9\s]', ' ', s)   # strip punctuation
    s = re.sub(r'\s+', ' ', s)
    return s.strip()

STOPWORDS = {'the','and','with','from','into','that','this','for','are',
             'cont','continued','part','a','an','in','of','to','at','on'}

def keywords(s):
    return set(w for w in norm(s).split() if len(w) > 2 and w not in STOPWORDS)

def best_match_score(title, page_text):
    """Return 0-1 score of how well title appears in the first 600 chars of page."""
    kw = keywords(title)
    if not kw:
        return 0
    page_norm = norm(page_text[:1200])
    hits = sum(1 for w in kw if w in page_norm)
    return hits / len(kw)

# ── page finder ───────────────────────────────────────────────────────────────

def find_session_page(pages_text, title, search_from=0):
    """Return 0-based page index where session title best matches."""
    n_title = norm(title)

    # Pass 1 — direct substring match anywhere in page
    for i in range(search_from, len(pages_text)):
        if n_title in norm(pages_text[i] or ''):
            return i

    # Pass 2 — keyword overlap ≥ 0.75 (strict, date-ordered)
    for i in range(search_from, len(pages_text)):
        if best_match_score(title, pages_text[i] or '') >= 0.75:
            return i

    # Pass 3 — keyword overlap ≥ 0.50 (lenient, broader window)
    for i in range(max(0, search_from - 2), len(pages_text)):
        if best_match_score(title, pages_text[i] or '') >= 0.50:
            return i

    return None   # genuinely not found — will reuse previous page boundary

# ── main processor ────────────────────────────────────────────────────────────

def process_pdf(pdf_path, volume_id):
    print(f"\n  PDF: {pdf_path.name}  →  volume {volume_id}")

    resp = sb.table("amherst_session") \
             .select("id, title") \
             .eq("volume_id", volume_id) \
             .order("id") \
             .execute()
    sessions = resp.data
    if not sessions:
        print(f"    No sessions for volume {volume_id} — skipping")
        return

    print(f"    Extracting text...")
    pages_text = []
    with pdfplumber.open(pdf_path) as pdf:
        total_pages = len(pdf.pages)
        for page in pdf.pages:
            pages_text.append(page.extract_text() or "")
    print(f"    {total_pages} pages | {len(sessions)} sessions")

    # Find page start for each session
    boundaries = []
    search_from = 0
    for s in sessions:
        page_idx = find_session_page(pages_text, s["title"], search_from)
        if page_idx is not None:
            boundaries.append((s["id"], page_idx))
            search_from = page_idx
        else:
            # Use last known position — transcript will overlap slightly
            # but is better than losing the session entirely
            fallback = boundaries[-1][1] if boundaries else 0
            boundaries.append((s["id"], fallback))
            print(f"    ! Not found (using fallback page {fallback + 1}): [{s['id']}] {s['title']}")

    # Build transcript rows with explicit sequential id
    transcripts = []
    existing_ids_resp = sb.table("amherst_transcript") \
                          .select("id") \
                          .order("id", desc=True) \
                          .limit(1) \
                          .execute()
    max_existing_id = existing_ids_resp.data[0]["id"] if existing_ids_resp.data else 0

    for i, (sid, p_start) in enumerate(boundaries):
        p_end = boundaries[i + 1][1] - 1 if i + 1 < len(boundaries) else total_pages - 1
        p_end = max(p_start, p_end)   # guard against same-page edge case
        content = "\n\n".join(
            pages_text[p] for p in range(p_start, p_end + 1) if pages_text[p]
        ).strip()
        transcripts.append({
            "id":         max_existing_id + i + 1,
            "session_id": sid,
            "volume_id":  volume_id,
            "page_start": p_start + 1,   # 1-indexed for display
            "page_end":   p_end + 1,
            "content":    content,
        })

    # Delete existing transcripts for this volume then insert fresh
    sb.table("amherst_transcript") \
      .delete() \
      .eq("volume_id", volume_id) \
      .execute()

    for batch_start in range(0, len(transcripts), 20):
        sb.table("amherst_transcript") \
          .insert(transcripts[batch_start:batch_start + 20]) \
          .execute()

    found = sum(1 for t in transcripts if t["content"])
    print(f"    v  {found}/{len(transcripts)} transcripts inserted")

    # Store storage path and page count on the volume row
    sb.table("amherst_volume") \
      .update({"storage_path": f"amherst/{pdf_path.name}", "total_pages": total_pages}) \
      .eq("id", volume_id) \
      .execute()

# ── entry point ───────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf-dir", default="./pdfs")
    parser.add_argument("--volume", type=int, default=None,
                        help="Process only this volume number (1-17)")
    args = parser.parse_args()

    pdf_dir = Path(args.pdf_dir)
    if not pdf_dir.exists():
        print(f"PDF directory not found: {pdf_dir}")
        return

    to_process = []
    for key, vol_id in FILENAME_TO_VOLUME.items():
        if args.volume and vol_id != args.volume:
            continue
        matches = list(pdf_dir.glob(f"*{key}*"))
        if matches:
            to_process.append((matches[0], vol_id))
        else:
            print(f"  ! No PDF for {key} (volume {vol_id})")

    print(f"Found {len(to_process)} PDFs to process")
    for pdf_path, vol_id in to_process:
        process_pdf(pdf_path, vol_id)

    print("\nTranscript import complete.")

if __name__ == "__main__":
    main()
