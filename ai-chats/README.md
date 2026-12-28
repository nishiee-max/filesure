# AI Conversation Exports (`ai-chats/`)

This folder preserves the **authentic AI conversations** used while building **FileSure**.

> **Integrity Notice:** No conversations have been fabricated, summarized as substitutes, or reconstructed. Every entry in the Antigravity export was converted directly from the original local `transcript_full.jsonl` source in chronological order.

---

## Files in This Folder

| File | Tracked in Git? | Purpose |
| :--- | :---: | :--- |
| **`antigravity-filesure-conversation.md`** | Yes | Complete chronological Markdown export of the original Antigravity build session (**publication copy** with personal paths redacted). |
| **`antigravity-original-transcript.jsonl`** | **No** (`.gitignore`) | Byte-for-byte **private local backup** of the original unmodified `transcript_full.jsonl` source. Excluded from public GitHub commits because it contains local Windows paths. |
| **`README.md`** | Yes | Explains the export format, disclosures, privacy redaction, and ChatGPT export checklist. |

---

## Export Format & Disclosures (`antigravity-filesure-conversation.md`)

Converted directly from `transcript_full.jsonl` (snapshot of **224 top-level JSONL records**, `2026-12-28T12:51:57Z` to `2026-12-28T17:55:21Z`):

- **Preserved verbatim in chronological order (224 top-level records total):**
  - `14` user messages (`USER_INPUT`)
  - `73` assistant turns (`PLANNER_RESPONSE`) with full visible responses
    - Containing **`122` nested tool calls** across `50` of those `73` `PLANNER_RESPONSE` records (*tool calls are nested inside assistant records and are not additional top-level records*)
  - `121` tool results (`GENERIC`) with full text outputs
  - `16` system notifications (`SYSTEM_MESSAGE`)
- **Markdown structure:** `224` top-level `## Step <N> — ...` sections and `122` nested `- **Tool:** ...` entries (`14 + 73 + 121 + 16 = 224`).
- **Source truncation:** `0` entries in `transcript_full.jsonl` contained `truncated_fields`.
- **Transparent omissions in the readable Markdown copy:**
  - `40` internal `thinking` reasoning blocks are omitted from Markdown readability and preserved intact inside the private `.jsonl` backup.
  - `3` inline binary screenshot `media` attachments are noted in place (not embedded as raw binaries in plain Markdown); the `2` verified final UI screenshots are saved in `docs/screenshots/`.
- **Snapshot note:** Because the build session was still active when the export was generated, the copy captures all turns up to `2026-12-28T17:55:21Z`.

---

## Privacy Redaction (Publication Copy Only)

To keep personal local system information out of a public GitHub repository, **only `antigravity-filesure-conversation.md`** had mechanical find-and-replace redactions applied:

- Local Windows username → `<username>`
- Local workspace path → `<project-root>`
- Local parent folder path → `<local-folder>`
- Local Antigravity conversation ID → `<conversation-id>`

The private backup (`antigravity-original-transcript.jsonl`) was **not altered** and remains identical to the original source file.

---

## ChatGPT Conversation Export Checklist *(Optional — if ChatGPT was used)*

If you also used ChatGPT while working on FileSure:

- [ ] Export the original ChatGPT conversation(s) via *Settings → Data controls → Export data* (extract only FileSure threads—do not commit your entire account archive) **or** save each thread as PDF/Markdown.
- [ ] Keep original prompts, responses, and dates unmodified.
- [ ] Review exported files for any API keys, passwords, emails, or personal info before committing.
- [ ] Place them inside `ai-chats/` with clear names (e.g., `chatgpt-planning.md` or `chatgpt-debugging.pdf`).
