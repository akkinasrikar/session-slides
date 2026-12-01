# Agent Memory, Semantic Caching & Stateful AI Agents with LangGraph

**Building Intelligent AI Applications That Remember, Retrieve and Optimize.**

An interactive, developer-conference-grade technical presentation built with **Vite**, **TypeScript**, **HTML5/CSS**, **Mermaid.js**, and **Lucide** icons, ready for local presenting and automated **GitHub Pages** deployment.

---

## Architecture Overview

```
src/
├── engine/
│   ├── vectorEngine.ts      # Deterministic local 64-d concept + n-gram embedding & cosine similarity
│   ├── memoryStore.ts       # User-isolated long-term memory (localStorage) + memory extraction
│   ├── semanticCache.ts     # Policy-gated semantic cache with configurable threshold τ & TTL
│   └── langGraphSim.ts      # Simulated LangGraph StateGraph runner with checkpoints & traces
├── components/
│   ├── interactiveDemo.ts   # Live interactive workbench (chat, graph trace, memory/cache/state inspector)
│   ├── presenterView.ts     # Presenter console (talk timer, speaker notes, next-slide preview, pop-out sync)
│   ├── overviewModal.ts     # Grid slide navigator (O / G)
│   ├── mermaidRenderer.ts   # Dark-themed Mermaid.js architecture diagram renderer
│   └── iconHelper.ts        # Tree-shaken Lucide SVG icon helper
├── slides/
│   ├── section1.ts          # Slides 1–4: Understanding the Problem
│   ├── section2.ts          # Slides 5–10: Agent Memory
│   ├── section3.ts          # Slides 11–15: Semantic Caching
│   ├── section4.ts          # Slides 16–20: LangGraph + Interactive Lab
│   ├── section5.ts          # Slides 21–22: Production Takeaways & Q&A
│   ├── simplified.ts        # 13-slide beginner-friendly Simplified Mode deck
│   └── index.ts
├── styles/
│   ├── main.css             # Conference theme, layout, transitions, notes drawer
│   ├── components.css       # Cards, tables, code blocks, demo shell, presenter view
│   └── print.css            # 16:9 PDF export stylesheet
└── main.ts                  # Hash router (#/title), keyboard controls, BroadcastChannel sync
```

---

## Key Presentation Features

- **Dual-Deck Toggle (`Simple Mode` button / `M` key)**:
  - **Technical Deep-Dive (22 Slides)**: Covers stateless LLM limits, short-term vs long-term memory, episodic vs semantic memory, memory consolidation, embeddings & cosine similarity, semantic caching trade-offs, LangGraph primitives, and production architecture.
  - **Simplified Mode (13 Slides)**: Designed for newcomers — uses intuitive analogies (scratchpad vs saved notebook, flowchart mental models), bite-sized visual cards, and a guided 3-step live playground without heavy database/math jargon.
- **Zero-API-Key Interactive Lab (Slide 20 / press `D`)**:
  - Switch between user profiles (`Alice Chen` vs `Bob Rivera`) to observe **strict user isolation**.
  - Start a **New Thread** to clear short-term checkpoint history while **persistent long-term memory** survives in `localStorage`.
  - Test **semantic cache hits vs misses** with an adjustable similarity threshold slider (`τ`).
  - Watch the **LangGraph workflow visualizer** animate each node (`check_cache` → `return_cached` or `retrieve_memory` → `generate_response` → `extract_memory` → `update_cache`) alongside live **Thread State JSON**.
- **Interactive Cosine Similarity Explorer** on Slide 13 demonstrating paraphrases vs negation traps (`enable MFA` vs `disable MFA`).
- **Conference Controls**:
  - `←` / `→` / `Space` / `PageDown` / `PageUp`: Navigate slides
  - `O` or `G`: Slide grid overview
  - `N`: Toggle speaker notes drawer
  - `P`: Presenter console (talk timer, speaker notes, next slide preview, plus **2nd-window pop-out** synced via `BroadcastChannel`)
  - `D`: Jump straight to the Interactive Lab
  - `F`: Fullscreen mode
  - **PDF Export**: Click `PDF` in the toolbar (or `Cmd/Ctrl + P`) for a clean 16:9 multi-page print layout.
  - **URL Hash Routing**: Deep-link directly to any slide (e.g., `#/title`, `#/memory-architecture`, `#/live-demo`).

---

## Local Setup

### Prerequisites
- **Node.js** >= 20
- **npm** >= 10

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build & Type Check

```bash
npm run build
npm run preview
```

---

## GitHub Pages Deployment

This repository includes `.github/workflows/deploy.yml` configured to build and deploy automatically to GitHub Pages whenever commits are pushed to `main`.

1. Push the repository to GitHub (`main` branch).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow builds with `GITHUB_ACTIONS=true` (setting Vite's `base` path to `/session-slides/`) and publishes `./dist` to GitHub Pages.
