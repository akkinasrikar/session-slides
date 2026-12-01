import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';
import { renderMermaidDiagram } from '../components/mermaidRenderer.ts';

export function createSection2Slides(): SlideDefinition[] {
  return [
    {
      id: 'slide-5',
      slug: 'what-is-agent-memory',
      number: 5,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'What Is Agent Memory?',
      subtitle: 'Dynamic, evolving, user-scoped state that lets an AI agent maintain continuity across turns and sessions.',
      layout: 'standard',
      speakerNotes: `Agent Memory is often confused with Static RAG or Semantic Caching. Let's make the boundary crystal clear:
- Static RAG indexes shared documentation or codebases (read-only knowledge).
- Semantic Cache stores prior query-response pairs to skip LLM execution.
- Agent Memory captures dynamic, user-specific facts, preferences, and interaction history—it augments the LLM prompt rather than replacing the LLM call.`,
      render: (container) => {
        container.innerHTML = `
          <div class="callout">
            ${iconSvgString('brainCircuit', 20)}
            <div>
              <strong>Core Distinction:</strong> <strong>Agent Memory</strong> personalizes and informs an LLM call across time;
              <strong>Semantic Caching</strong> bypasses an LLM call for repeated equivalent questions.
            </div>
          </div>

          <table class="tech-table">
            <thead>
              <tr>
                <th>Dimension</th>
                <th>Agent Memory</th>
                <th>Static RAG</th>
                <th>Semantic Cache</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Primary Goal</strong></td>
                <td>Personalization &amp; continuity</td>
                <td>Ground answers in external docs</td>
                <td>Reduce LLM latency &amp; token cost</td>
              </tr>
              <tr>
                <td><strong>Mutability</strong></td>
                <td>Read / Write / Consolidate continuously</td>
                <td>Mostly read-only (batch re-indexed)</td>
                <td>Write-on-miss, expire via TTL</td>
              </tr>
              <tr>
                <td><strong>Data Isolation</strong></td>
                <td>Strictly scoped per <code>user_id</code> / <code>tenant_id</code></td>
                <td>Shared org or ACL-filtered corpus</td>
                <td>Global (stateless FAQ) or tenant-scoped</td>
              </tr>
              <tr>
                <td><strong>Effect on LLM</strong></td>
                <td>Injects relevant context into prompt</td>
                <td>Injects retrieved doc chunks into prompt</td>
                <td><strong>Skips LLM call</strong> on similarity hit</td>
              </tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      id: 'slide-6',
      slug: 'short-term-vs-long-term',
      number: 6,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'Short-Term vs Long-Term Memory',
      subtitle: 'Thread-scoped working memory (within a conversation) vs cross-thread persistent memory (across days and sessions).',
      layout: 'standard',
      speakerNotes: `In engineering terms, short-term memory is scoped to a single thread_id. It holds the current conversation buffer, intermediate tool outputs, and graph state. We manage its size via sliding windows or rolling summaries so we don't blow up the context window.
Long-term memory is scoped to a user_id or org_id namespace and survives across thread_ids, server restarts, and months of usage. Click the tabs to compare how both are modeled.`,
      render: (container) => {
        container.innerHTML = `
          <div class="slide-tabs">
            <button class="slide-tab-btn active" data-mem-tab="compare">Side-by-Side Comparison</button>
            <button class="slide-tab-btn" data-mem-tab="code">Implementation Pattern (Thread vs Store)</button>
          </div>
          <div id="slide-6-content"></div>
        `;

        const contentEl = container.querySelector<HTMLElement>('#slide-6-content')!;
        const renderCompare = () => {
          contentEl.innerHTML = `
            <div class="grid-2">
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('clock', 18)}</div>
                  <h3 class="card-title">Short-Term Memory (Working State)</h3>
                </div>
                <ul class="clean-list">
                  <li><strong>Scope:</strong> Single conversation / <code>thread_id</code>.</li>
                  <li><strong>Contents:</strong> Recent messages, tool call results, scratchpad variables.</li>
                  <li><strong>Management:</strong> Sliding window (<code>trimMessages</code>) or running summarization.</li>
                  <li><strong>Backing Store:</strong> LangGraph Checkpointer (Redis / Postgres).</li>
                </ul>
              </div>

              <div class="card card-accent-violet">
                <div class="card-header">
                  <div class="card-icon violet">${iconSvgString('database', 18)}</div>
                  <h3 class="card-title">Long-Term Memory (Persistent Store)</h3>
                </div>
                <ul class="clean-list">
                  <li><strong>Scope:</strong> Cross-thread, keyed by <code>(tenant_id, user_id)</code>.</li>
                  <li><strong>Contents:</strong> Language preferences, architecture facts, past support incidents.</li>
                  <li><strong>Management:</strong> Selective extraction, deduplication, and vector retrieval.</li>
                  <li><strong>Backing Store:</strong> Vector DB / Postgres <code>pgvector</code> / LangGraph <code>BaseStore</code>.</li>
                </ul>
              </div>
            </div>
          `;
        };

        const renderCode = () => {
          contentEl.innerHTML = `
            <div class="code-block">
              <div class="code-header">
                <span>memory_scoping.ts</span>
                <span class="tag cyan">Short-Term vs Long-Term</span>
              </div>
              <pre><span class="tok-cmt">// 1. Short-Term: Checkpointer tracks per-thread messages &amp; graph step</span>
<span class="tok-kw">const</span> config = { configurable: { thread_id: <span class="tok-str">"thread-94a2"</span>, user_id: <span class="tok-str">"alice"</span> } };

<span class="tok-cmt">// 2. Long-Term: Store is partitioned by user namespace across ALL threads</span>
<span class="tok-kw">const</span> namespace = [<span class="tok-str">"memories"</span>, config.configurable.user_id];
<span class="tok-kw">const</span> memories = <span class="tok-kw">await</span> store.<span class="tok-fn">search</span>(namespace, { query: userPrompt, limit: <span class="tok-num">3</span> });</pre>
            </div>
          `;
        };

        renderCompare();
        container.querySelectorAll<HTMLButtonElement>('[data-mem-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            container.querySelectorAll('.slide-tab-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.memTab === 'compare') renderCompare();
            else renderCode();
          });
        });
      },
    },
    {
      id: 'slide-7',
      slug: 'episodic-vs-semantic',
      number: 7,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'Episodic vs Semantic Memory',
      subtitle: 'Borrowed from cognitive science (CoALA framework): separating timeless facts from timestamped experiences.',
      layout: 'standard',
      speakerNotes: `When designing long-term memory schemas, don't dump everything into one unstructured text blob. Distinguish at least two primary memory types:
- Semantic Memory stores declarative facts and preferences ("User prefers Rust + Axum", "Billing API uses Idempotency-Key"). These are updated/upserted when preferences change.
- Episodic Memory stores past events with temporal context ("On Nov 18, resolved Redis connection leak in rate-limiter by switching to pooled connections"). Great for few-shot recall of past debugging or customer support resolutions!
- Procedural Memory captures evolving system instructions and tool usage rules.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-3">
            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('book', 18)}</div>
                <h3 class="card-title">Semantic Memory</h3>
              </div>
              <p><strong>What the agent knows.</strong> Timeless facts, preferences, and domain profile.</p>
              <ul class="clean-list">
                <li><em>"Alice prefers Rust (Axum + Tokio) for backend APIs."</em></li>
                <li><em>"Org uses PostgreSQL 16 + PgBouncer."</em></li>
                <li><strong>Write policy:</strong> Upsert / overwrite on conflict.</li>
              </ul>
            </div>

            <div class="card card-accent-amber">
              <div class="card-header">
                <div class="card-icon amber">${iconSvgString('clock', 18)}</div>
                <h3 class="card-title">Episodic Memory</h3>
              </div>
              <p><strong>What the agent experienced.</strong> Timestamped interactions &amp; outcomes.</p>
              <ul class="clean-list">
                <li><em>"2026-11-18: Fixed Redis connection leak during traffic spike."</em></li>
                <li><em>"Customer #4821 received credit note for duplicate invoice."</em></li>
                <li><strong>Write policy:</strong> Append with timestamp &amp; outcome tags.</li>
              </ul>
            </div>

            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('code', 18)}</div>
                <h3 class="card-title">Procedural Memory</h3>
              </div>
              <p><strong>How the agent acts.</strong> System prompts, guardrails &amp; learned tool heuristics.</p>
              <ul class="clean-list">
                <li><em>"Always include unit tests when generating TypeScript modules."</em></li>
                <li><em>"Verify invoice status before calling /void."</em></li>
                <li><strong>Write policy:</strong> Versioned prompt / policy updates.</li>
              </ul>
            </div>
          </div>

          <div class="callout emerald">
            ${iconSvgString('shield', 18)}
            <div>
              <strong>Engineering Benefit:</strong> Typing memories allows different retention policies—upsert semantic preferences to prevent contradictions, while keeping episodic logs immutable for auditability and few-shot debugging recall.
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-8',
      slug: 'how-long-term-memory-works',
      number: 8,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'How Long-Term Memory Works',
      subtitle: 'Memory is not raw chat log dumping — it requires selective extraction, consolidation, and conflict resolution.',
      layout: 'diagram',
      speakerNotes: `If you embed every single chat turn verbatim, retrieval quality collapses fast because noise ("Thanks!", "Can you format that?") crowds out signal.
Production memory pipelines run an asynchronous or post-turn consolidation step:
1. Extract candidate facts or preferences from the turn.
2. Query existing user memories for related items.
3. Decide: ADD (new fact), UPDATE (e.g. user switched from Express to Fastify), or NOOP (transient chatter).`,
      render: (container) => {
        container.innerHTML = `
          <div id="mermaid-slide-8"></div>

          <div class="grid-3">
            <div class="card">
              <div class="card-header">
                <span class="tag cyan">Step 1</span>
                <h3 class="card-title">Salience Filtering</h3>
              </div>
              <p>Ignore ephemeral chatter (<em>"looks good"</em>). Only extract durable preferences, stack choices, and incident outcomes.</p>
            </div>
            <div class="card">
              <div class="card-header">
                <span class="tag violet">Step 2</span>
                <h3 class="card-title">Conflict Consolidation</h3>
              </div>
              <p>Compare new fact against existing vectors. Update <em>"prefers npm"</em> → <em>"switched to pnpm"</em> instead of storing both.</p>
            </div>
            <div class="card">
              <div class="card-header">
                <span class="tag emerald">Step 3</span>
                <h3 class="card-title">Async Write Path</h3>
              </div>
              <p>Run extraction in the background after streaming the response so memory writes add <strong>0ms</strong> to user-perceived latency.</p>
            </div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-slide-8');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart LR
              T["Conversation Turn"] --> EX["Memory Extractor\\n(LLM / Classifier)"]
              EX -->|"Transient chatter"| NOOP["Discard (NOOP)"]
              EX -->|"Durable fact"| CMP["Search Existing User Memories"]
              CMP -->|"New topic"| ADD["INSERT New Vector"]
              CMP -->|"Contradicts old fact"| UPD["UPDATE / Supersede Old Fact"]
              style ADD fill:#0e2923,stroke:#34d399,color:#d1fae5
              style UPD fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style NOOP fill:#1e293b,stroke:#64748b,color:#94a3b8`,
            'Memory consolidation prevents conflicting facts and vector index bloat'
          );
        }
      },
    },
    {
      id: 'slide-9',
      slug: 'memory-architecture',
      number: 9,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'Memory Architecture: Extraction, Embeddings, Storage & Retrieval',
      subtitle: 'End-to-end data pipeline with strict user/tenant isolation before vector similarity scoring.',
      layout: 'split',
      speakerNotes: `Look closely at the retrieval order here: Metadata filtering (tenant_id, user_id) MUST happen before or as a pre-filter inside the ANN vector index—never post-filter after top-K, or one user's memories could crowd out another's or leak across tenants!
In production, pair pgvector / Qdrant / Pinecone with hybrid scoring: semantic cosine similarity + recency decay + access frequency.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('layers', 18)}</div>
                  <h3 class="card-title">4-Stage Memory Pipeline</h3>
                </div>
                <ol class="clean-list">
                  <li><strong>Extraction:</strong> Structured JSON output (<code>kind</code>, <code>content</code>, <code>confidence</code>).</li>
                  <li><strong>Embedding:</strong> Dense vector <code>v ∈ ℝ^d</code> (e.g., 1536-d), L2-normalized.</li>
                  <li><strong>Storage:</strong> Partitioned by <code>namespace = (tenant_id, user_id)</code> with HNSW index.</li>
                  <li><strong>Retrieval:</strong> Pre-filter by <code>user_id</code> → Cosine top-k → Rerank by recency + relevance.</li>
                </ol>
              </div>

              <div class="callout rose">
                ${iconSvgString('lock', 18)}
                <div>
                  <strong>Isolation Rule:</strong> Always enforce <code>WHERE user_id = $1</code> as a <strong>pre-filter</strong> inside the vector query. Post-filtering top-k results risks empty sets or cross-tenant data exposure.
                </div>
              </div>
            </div>

            <div class="code-block">
              <div class="code-header">
                <span>memory_schema.sql (pgvector)</span>
                <span class="tag violet">Multi-Tenant Safe</span>
              </div>
              <pre><span class="tok-kw">CREATE TABLE</span> agent_memories (
  id         <span class="tok-fn">UUID PRIMARY KEY</span>,
  tenant_id  <span class="tok-fn">TEXT NOT NULL</span>,
  user_id    <span class="tok-fn">TEXT NOT NULL</span>,
  kind       <span class="tok-fn">TEXT NOT NULL</span>, <span class="tok-cmt">-- 'semantic' | 'episodic'</span>
  content    <span class="tok-fn">TEXT NOT NULL</span>,
  embedding  <span class="tok-fn">VECTOR</span>(<span class="tok-num">1536</span>),
  updated_at <span class="tok-fn">TIMESTAMPTZ DEFAULT NOW</span>()
);

<span class="tok-cmt">-- Pre-filtered similarity retrieval</span>
<span class="tok-kw">SELECT</span> id, kind, content,
       <span class="tok-num">1</span> - (embedding &lt;=&gt; $query_vec) <span class="tok-kw">AS</span> score
<span class="tok-kw">FROM</span> agent_memories
<span class="tok-kw">WHERE</span> tenant_id = $tenant <span class="tok-kw">AND</span> user_id = $user
<span class="tok-kw">ORDER BY</span> embedding &lt;=&gt; $query_vec
<span class="tok-kw">LIMIT</span> <span class="tok-num">5</span>;</pre>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-10',
      slug: 'coding-assistant-example',
      number: 10,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'Practical Example: AI Coding Assistant Across Sessions',
      subtitle: 'How a developer’s stack preferences persist seamlessly from Monday’s thread to Friday’s brand-new session.',
      layout: 'standard',
      speakerNotes: `Here is a concrete developer workflow we have all experienced.
In Session 1 (Thread A), Alice says she builds microservices in Rust with Axum and PostgreSQL. The extractor writes two semantic memories under Alice's user namespace.
Four days later, Alice opens a brand new IDE session (Thread B). Short-term buffer is empty! When she asks "Scaffold a /healthz endpoint with DB check", the agent retrieves her Rust/Axum + Postgres memories and outputs idiomatic Rust + SQLx without asking her to repeat herself.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-cyan">
              <div class="card-header">
                <span class="tag cyan">Session 1 • Thread #A104</span>
                <h3 class="card-title">Monday: Learning Preferences</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">
                <strong style="color:var(--accent-cyan);">Alice:</strong> "I prefer Rust with Axum + Tokio for backend services, and we run PostgreSQL 16 behind PgBouncer."
              </div>
              <div class="mem-item" style="border-color:rgba(167,139,250,0.35);">
                <span class="tag violet">Extracted → Long-Term Store (user: alice)</span>
                <ul class="clean-list" style="margin-top:6px;">
                  <li><code>[preference]</code> Prefers Rust (Axum + Tokio) for backend APIs</li>
                  <li><code>[semantic]</code> Production DB: PostgreSQL 16 + PgBouncer</li>
                </ul>
              </div>
            </div>

            <div class="card card-accent-emerald">
              <div class="card-header">
                <span class="tag emerald">Session 2 • Thread #B892 (4 Days Later)</span>
                <h3 class="card-title">Friday: New Empty Thread</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">
                <strong style="color:var(--accent-emerald);">Alice:</strong> "Scaffold a <code>/healthz</code> endpoint that verifies DB connectivity."
              </div>
              <div class="code-block" style="margin-top:8px;">
                <div class="code-header">
                  <span>Retrieved 2 memories (0.89 cosine) → Output</span>
                </div>
                <pre><span class="tok-kw">async fn</span> <span class="tok-fn">healthz</span>(State(pool): State&lt;PgPool&gt;) -&gt; StatusCode {
  <span class="tok-kw">match</span> sqlx::<span class="tok-fn">query</span>(<span class="tok-str">"SELECT 1"</span>).<span class="tok-fn">execute</span>(&amp;pool).<span class="tok-kw">await</span> {
    <span class="tok-fn">Ok</span>(_) =&gt; StatusCode::OK,
    <span class="tok-fn">Err</span>(_) =&gt; StatusCode::SERVICE_UNAVAILABLE,
  }
}</pre>
              </div>
            </div>
          </div>
        `;
      },
    },
  ];
}
