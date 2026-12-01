import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';
import { renderMermaidDiagram } from '../components/mermaidRenderer.ts';

export function createSection1Slides(onNavigateSlug: (slug: string) => void): SlideDefinition[] {
  return [
    {
      id: 'slide-1',
      slug: 'title',
      number: 1,
      section: 'Understanding the Problem',
      sectionIndex: 1,
      title: 'Agent Memory, Semantic Caching & Stateful AI Agents with LangGraph',
      subtitle: 'Building Intelligent AI Applications That Remember, Retrieve and Optimize.',
      layout: 'hero',
      speakerNotes: `Welcome everyone. Today we are going to break down the three architectural pillars that turn brittle, stateless LLM wrappers into production-grade AI systems:
1. Agent Memory (short-term thread state vs persistent, user-isolated long-term memory)
2. Semantic Caching (cutting LLM latency and cost via embedding similarity)
3. LangGraph (deterministic stateful orchestration, conditional routing, and checkpointing)

Feel free to press 'D' at any point or advance to Slide 20 for our live interactive simulator.`,
      render: (container) => {
        container.innerHTML = `
          <div class="hero-slide">
            <div class="hero-badge">
              ${iconSvgString('sparkles', 14)}
              <span>AI Engineering Architecture Talk • Software &amp; AI Engineers</span>
            </div>
            <h1 class="hero-title">Agent Memory, Semantic Caching &amp; Stateful AI Agents with LangGraph</h1>
            <p class="hero-subtitle">Building Intelligent AI Applications That Remember, Retrieve and Optimize.</p>

            <div class="hero-pillars">
              <div class="card card-accent-violet">
                <div class="card-header">
                  <div class="card-icon violet">${iconSvgString('brain', 18)}</div>
                  <h3 class="card-title">Agent Memory</h3>
                </div>
                <p>User-isolated short-term &amp; long-term recall across sessions (preferences, facts, episodes).</p>
              </div>
              <div class="card card-accent-emerald">
                <div class="card-header">
                  <div class="card-icon emerald">${iconSvgString('zap', 18)}</div>
                  <h3 class="card-title">Semantic Caching</h3>
                </div>
                <p>Vector-similarity fast path that skips redundant LLM inference for paraphrased queries.</p>
              </div>
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('workflow', 18)}</div>
                  <h3 class="card-title">LangGraph</h3>
                </div>
                <p>Cyclic graph orchestration with typed state, conditional routing, and durable checkpoints.</p>
              </div>
            </div>

            <div class="hero-actions">
              <button class="btn-primary" id="hero-start-btn">
                <span>Start Presentation</span>
                ${iconSvgString('arrowRight', 16)}
              </button>
              <button class="btn-secondary" id="hero-demo-btn">
                ${iconSvgString('play', 15)}
                <span>Jump to Live Demo (D)</span>
              </button>
              <span class="shortcut-hint" style="margin-left:8px;">Keys: ← → navigate • P presenter • O overview • N notes</span>
            </div>
          </div>
        `;
        container.querySelector('#hero-start-btn')?.addEventListener('click', () => onNavigateSlug('stateless-llms'));
        container.querySelector('#hero-demo-btn')?.addEventListener('click', () => onNavigateSlug('live-demo'));
      },
    },
    {
      id: 'slide-2',
      slug: 'stateless-llms',
      number: 2,
      section: 'Understanding the Problem',
      sectionIndex: 1,
      title: 'Why Traditional LLM Applications Are Stateless',
      subtitle: 'Model inference is a pure function over the current prompt window — nothing persists automatically between API calls.',
      layout: 'split',
      speakerNotes: `An LLM API endpoint (like /v1/responses or /v1/chat/completions) has no built-in session memory. Every request starts from scratch with frozen model weights.
Developers typically simulate memory by appending every turn to an in-memory messages[] array and resending the entire transcript on every call. Once the session ends or the server restarts, all context disappears — and even within a session, stuffing 50k tokens into every turn destroys latency and budget.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="card card-accent-rose">
                <div class="card-header">
                  <div class="card-icon rose">${iconSvgString('server', 18)}</div>
                  <h3 class="card-title">Inference Has No Built-in State</h3>
                </div>
                <ul class="clean-list">
                  <li><strong>Frozen Weights:</strong> Models do not update parameters from user conversations at runtime.</li>
                  <li><strong>Ephemeral Context Window:</strong> RAM inside a single HTTP call; vanished once the response streams back.</li>
                  <li><strong>Naive Workaround Fails:</strong> Resending full <code>messages[]</code> hits token limits, degrades attention ("lost in the middle"), and dies when the browser tab closes.</li>
                </ul>
              </div>

              <div class="code-block">
                <div class="code-header">
                  <span>stateless_wrapper.ts</span>
                  <span class="tag rose">Anti-pattern</span>
                </div>
                <pre><span class="tok-cmt">// Every request re-sends entire history; zero cross-session memory</span>
<span class="tok-kw">const</span> res = <span class="tok-kw">await</span> llm.<span class="tok-fn">generate</span>({
  system: <span class="tok-str">"You are a coding assistant."</span>,
  messages: fullTranscriptArray, <span class="tok-cmt">// Grows O(N) tokens per turn!</span>
});</pre>
              </div>
            </div>

            <div id="mermaid-slide-2"></div>
          </div>
        `;
        const diagramEl = container.querySelector<HTMLElement>('#mermaid-slide-2');
        if (diagramEl) {
          void renderMermaidDiagram(
            diagramEl,
            `flowchart LR
              U["Developer Request"] --> API["Stateless LLM Endpoint"]
              API -->|"Frozen Weights + Context Window"| R["Response"]
              R -->|"HTTP Connection Closes"| X["Context Discarded"]
              style X fill:#2b121b,stroke:#fb7185,color:#fecdd3
              style API fill:#11223a,stroke:#38bdf8,color:#f1f5f9`,
            'Traditional stateless inference discards state on every boundary'
          );
        }
      },
    },
    {
      id: 'slide-3',
      slug: 'engineering-challenges',
      number: 3,
      section: 'Understanding the Problem',
      sectionIndex: 1,
      title: 'Challenges: Forgotten Context, Repeated Calls, Latency & Cost',
      subtitle: 'Stateless wrappers break down quickly under real engineering workloads and high-volume support traffic.',
      layout: 'standard',
      speakerNotes: `Let's quantify why stateless architectures hurt both UX and infrastructure budgets:
1. Forgotten Context: A staff engineer tells an AI coding assistant on Monday they use Rust + Axum. On Tuesday in a new thread, the assistant outputs Python Flask.
2. Repeated LLM Calls: In developer docs or billing support bots, 30-50% of incoming queries are semantic paraphrases ("How do I void an invoice?" vs "Cancel an unpaid customer bill"). Paying full LLM tokens every time is pure waste.
3. Latency & Cost: Frontier reasoning models take 800ms-3000ms+ and compound cost linearly with bloated prompt histories.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-rose">
              <div class="card-header">
                <div class="card-icon rose">${iconSvgString('alert', 18)}</div>
                <h3 class="card-title">1. Forgotten Context Across Sessions</h3>
              </div>
              <p>Users constantly re-explain their tech stack, repo conventions, and prior debugging incidents whenever a new chat thread starts.</p>
            </div>

            <div class="card card-accent-amber">
              <div class="card-header">
                <div class="card-icon amber">${iconSvgString('refresh', 18)}</div>
                <h3 class="card-title">2. Redundant LLM Calls on Similar Queries</h3>
              </div>
              <p>Exact-match caches miss paraphrased questions (e.g., <em>"void an invoice"</em> vs <em>"cancel customer bill"</em>), forcing expensive re-inference.</p>
            </div>

            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('clock', 18)}</div>
                <h3 class="card-title">3. High P95 Latency</h3>
              </div>
              <p>Multi-step tool loops and long-context prompts routinely push end-to-end latency past <strong>1.5s – 4.0s</strong> per turn.</p>
            </div>

            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('activity', 18)}</div>
                <h3 class="card-title">4. Token &amp; Compute Cost Bloat</h3>
              </div>
              <p>Resending raw 20-turn transcripts multiplies input token spend while diluting reasoning quality with irrelevant chatter.</p>
            </div>
          </div>

          <div class="metric-grid">
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-rose);">0%</div>
              <div class="metric-label">Cross-thread recall in stateless apps</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-amber);">30–45%</div>
              <div class="metric-label">Typical paraphrased repeat queries in support</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-cyan);">~15ms vs 1.2s</div>
              <div class="metric-label">Semantic cache hit vs full LLM roundtrip</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-emerald);">O(k)</div>
              <div class="metric-label">Bounded prompt tokens with selective retrieval</div>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-4',
      slug: 'stateful-vision',
      number: 4,
      section: 'Understanding the Problem',
      sectionIndex: 1,
      title: 'What Intelligent Stateful AI Applications Look Like',
      subtitle: 'Separating orchestration, personalized memory, and semantic caching into distinct, composable layers.',
      layout: 'diagram',
      speakerNotes: `The core architectural insight of this talk is separation of concerns:
- LangGraph owns the execution graph, conditional routing, and thread checkpoints.
- Agent Memory owns user-isolated durable context (what the agent knows about this specific developer or customer).
- Semantic Cache owns fast-path shortcutting for equivalent queries (how we avoid redundant LLM compute).
Conflating these three layers is the #1 mistake teams make in production.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-3">
            <div class="card card-accent-emerald">
              <div class="card-header">
                <div class="card-icon emerald">${iconSvgString('zap', 18)}</div>
                <h3 class="card-title">Optimize: Semantic Cache</h3>
              </div>
              <p>Intercepts semantically equivalent stateless queries in <strong>~15ms</strong> before invoking the LLM.</p>
            </div>
            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('brain', 18)}</div>
                <h3 class="card-title">Remember: Agent Memory</h3>
              </div>
              <p>Retrieves user-scoped facts, preferences, and past episodes to personalize reasoning.</p>
            </div>
            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('workflow', 18)}</div>
                <h3 class="card-title">Orchestrate: LangGraph</h3>
              </div>
              <p>Coordinates nodes, tool retries, state reducers, and durable thread checkpoints.</p>
            </div>
          </div>

          <div id="mermaid-slide-4"></div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-slide-4');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart LR
              Q["Incoming Query"] --> LG["LangGraph Orchestrator"]
              LG --> SC{"Semantic Cache\\nHit?"}
              SC -->|"Yes (~15ms)"| OUT["Fast Response"]
              SC -->|"No (Miss / Personalized)"| MEM["Agent Memory Store\\n(User-Isolated)"]
              MEM --> LLM["LLM + Tools"]
              LLM --> SAVE["Extract Memory &\\nCheckpoint Thread"]
              SAVE --> OUT
              style SC fill:#0e2923,stroke:#34d399,color:#d1fae5
              style MEM fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style LG fill:#11223a,stroke:#38bdf8,color:#e0f2fe`,
            'High-level interaction between LangGraph, Semantic Cache, and Agent Memory'
          );
        }
      },
    },
  ];
}
