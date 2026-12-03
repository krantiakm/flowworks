# Flowworks (by Vulcan) — Standalone Annual Goal-Setting Experience

Flowworks is a standalone, visually guided web experience for the **January 2027 facilitated workshop** (5–10 participants) and independent self-guided use. Participants move through six connected workspaces with a persistent personal canvas to turn rough aspirations into specific, humane goals matched to compatible approaches—and leave with a deliberately typeset, paginated PDF and a structured JSON export compatible with future **Vulcan** import.

## Implemented vs. Future Scope

**Implemented in this standalone tool:**
- Six connected workspaces + persistent Personal Canvas (`Explore life`, `Discover possibilities`, `Make a goal concrete`, `Recognize patterns`, `Find an approach`, `Compose 2027`).
- Versioned curated content library (`src/content/`, v`2027.1.0-workshop`): 8 adaptable life lenses (renamable & extensible), 80 curated goal examples (10 per area), and 24 contextual pattern prompts + custom personal patterns.
- Multi-goal support with stable IDs (`flowworks.record.v2`), supporting Focus, Maintenance, Exploratory ("Keep this as a direction for now"), Deferred, and Released goals without penalty.
- Live **Scaffolding Continuum** (`More freedom` — `A few anchors` — `More scaffolding`) transforming Next Moves, Rhythm, and Review Cadence immediately.
- Four-way goal–pattern relationships (`Supporting`, `Creating friction`, `Doing both`, `Not yet understood`) and five legitimate friction responses (`Use constructively`, `Change surroundings/support`, `Experiment with a different response`, `Renegotiate goal/method/timing`, `Defer or release`).
- Browser-local auto-save, downloadable JSON backup & restore, explicit opt-in facilitator sharing, and structured `flowworks.vulcan.v2` export (never transmitted automatically).
- Multi-page paginated A4 PDF generator (`pdf-lib`) using the Vulcan & Flowworks brand palette (`#352238` Aubergine, `#F4EFE7` Warm Ivory, `#29232C` Ink, `#A85F49` Copper, `#D4BFE2` Lavender, `#3D6E67` Teal) with privacy toggles to exclude private notes or pattern details.
- Optional server endpoint (`server/index.mjs`) for bounded AI assistance (`interpret`, `clarify`, `suggest_wording`, `surface_connections`) with server-side credentials and an offline-safe editorial guide fallback (never mislabelled as live AI).

**Explicitly deferred to broader Vulcan V1 (not required here):**
- OAuth integrations (Gmail, Drive, Calendar, WhatsApp, SMS), mobile intelligence feed, persistent multi-tenant cloud memory, and delegated action execution.

## Setup & Running Locally

```bash
npm install
```

### Development (Vite + optional API server)
```bash
# Terminal 1 — optional bounded AI & health API on port 3001
npm run server

# Terminal 2 — Vite frontend with /api proxy
npm run dev
```

### Production / Workshop Deployment
```bash
npm run build
npm start
# Serves the compiled dist/ app and /api/assist on http://localhost:3001 (or $PORT)
```

### Optional Server-Side AI Provider
By default, `/api/assist` runs with the built-in **editorial guide** (no credentials required). To enable live bounded AI on the server, set one of:
- `OPENAI_API_KEY` (optional `OPENAI_MODEL`, default `gpt-4o-mini`)
- `GEMINI_API_KEY` (optional `GEMINI_MODEL`, default `gemini-2.0-flash`)
- `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL`, default `claude-3-5-haiku-latest`)

## Brand Assets Note
The inline SVG mark in `src/components/VulcanMark.tsx` renders the approved Vulcan serif `V` mark (warm ivory on aubergine) with exact brand hex tokens in `src/styles/design-system.css`. When deploying on a machine with the local Windows brand kit (`vulcan-brand-v1/01-masters`), you can drop the master SVG files into `public/brand/` and reference them directly if desired.

## Privacy & Limitations
- **Local storage disclosure:** Browser `localStorage` is convenient for an account-free pilot, not an encrypted vault or cross-device sync. Participants should download a **Backup (.json)** from `Save & Privacy` if they want a permanent copy or to resume on another device.
- **Zero automatic facilitator access:** Participants cannot see each other's records, and facilitators only receive data if a participant explicitly checks consent and exports a Facilitator Summary.
