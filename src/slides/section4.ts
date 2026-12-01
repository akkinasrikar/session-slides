import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';
import { renderMermaidDiagram } from '../components/mermaidRenderer.ts';
import { mountInteractiveDemo } from '../components/interactiveDemo.ts';

export function createSection4Slides(): SlideDefinition[] {
  return [
    {
      id: 'slide-16',
      slug: 'what-is-langgraph',
      number: 16,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'What Is LangGraph and Why Do We Need It?',
      subtitle: 'A stateful, cyclic graph orchestration runtime — distinct from your memory database or cache layer.',
      layout: 'split',
      speakerNotes: `Traditional DAG pipelines (A -> B -> C) break as soon as an AI agent needs loops, tool-call retries, conditional branching, or human approval pauses.
LangGraph models agent execution as a directed cyclic state machine inspired by Pregel/Apache Beam supersteps.
Important architectural distinction: LangGraph is the ORCHESTRATION ENGINE. Its Checkpointer manages thread-level execution state, while your external vector database or LangGraph Store holds long-term memory, and Redis/pgvector holds your semantic cache.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('workflow', 18)}</div>
                  <h3 class="card-title">Why Linear Chains Aren't Enough</h3>
                </div>
                <ul class="clean-list">
                  <li><strong>Cycles &amp; Retries:</strong> Tool call failed? Route back to the LLM with the error trace.</li>
                  <li><strong>Conditional Branching:</strong> Skip LLM completely on semantic cache hit; route to human review on sensitive mutations.</li>
                  <li><strong>Durable Execution:</strong> Pause at a breakpoint, persist state to Postgres, resume hours later on another worker pod.</li>
                </ul>
              </div>

              <div class="callout">
                ${iconSvgString('gitBranch', 18)}
                <div>
                  <strong>Orchestration ≠ Storage:</strong> LangGraph defines <em>control flow &amp; state transitions</em>. Memory Stores and Semantic Caches are <em>data services</em> accessed by graph nodes.
                </div>
              </div>
            </div>

            <div id="mermaid-slide-16"></div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-slide-16');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart TD
              S(["START"]) --> A["check_cache"]
              A -->|"HIT"| C["return_cached"]
              A -->|"MISS"| M["retrieve_memory"]
              M --> L["agent_llm"]
              L -->|"tool_calls?"| T["execute_tools"]
              T -->|"loop back"| L
              L -->|"final answer"| E["extract_memory & update_cache"]
              C --> FIN(["END"])
              E --> FIN
              style A fill:#11223a,stroke:#38bdf8,color:#e0f2fe
              style C fill:#0e2923,stroke:#34d399,color:#d1fae5
              style M fill:#1b1736,stroke:#a78bfa,color:#ede9fe`,
            'Cyclic StateGraph with conditional cache short-circuit and tool loop'
          );
        }
      },
    },
    {
      id: 'slide-17',
      slug: 'langgraph-primitives',
      number: 17,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'Nodes, Edges, State, Conditional Routing & Checkpointing',
      subtitle: 'The five building blocks that make LangGraph deterministic, inspectable, and fault-tolerant.',
      layout: 'split',
      speakerNotes: `Let's inspect the five core primitives in LangGraph:
1. State (Annotation.Root): A typed schema shared across all nodes with explicit reducers (for example, append messages rather than overwriting).
2. Nodes: Pure or async functions receiving (state, config, store) and returning a partial state update.
3. Edges & Conditional Edges: Deterministic transitions or router functions inspecting state (e.g., cacheHit ? "return_cached" : "retrieve_memory").
4. Checkpointer (PostgresSaver / RedisSaver): Automatically snapshots state after every superstep keyed by thread_id, enabling short-term memory, fault recovery, and time-travel debugging.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="card">
                <div class="card-header"><span class="tag cyan">1. State + Reducers</span><h3 class="card-title">Typed Shared Schema</h3></div>
                <p>Defines fields like <code>messages</code> (append reducer), <code>cacheHit</code>, and <code>retrievedMemories</code>.</p>
              </div>
              <div class="card">
                <div class="card-header"><span class="tag violet">2. Nodes &amp; 3. Edges</span><h3 class="card-title">Compute + Routing</h3></div>
                <p>Nodes return partial state patches; conditional edges inspect state to pick the next node dynamically.</p>
              </div>
              <div class="card">
                <div class="card-header"><span class="tag emerald">4. Checkpointer vs 5. Store</span><h3 class="card-title">Thread State vs Cross-Thread LTM</h3></div>
                <p><code>Checkpointer</code> persists short-term thread snapshots (<code>thread_id</code>); <code>Store</code> persists cross-thread user memory (<code>user_id</code>).</p>
              </div>
            </div>

            <div class="code-block">
              <div class="code-header">
                <span>agent_graph.ts</span>
                <span class="tag cyan">LangGraph.js Pattern</span>
              </div>
              <pre><span class="tok-kw">const</span> graph = <span class="tok-kw">new</span> <span class="tok-fn">StateGraph</span>(AgentState)
  .<span class="tok-fn">addNode</span>(<span class="tok-str">"check_cache"</span>, checkCacheNode)
  .<span class="tok-fn">addNode</span>(<span class="tok-str">"return_cached"</span>, returnCachedNode)
  .<span class="tok-fn">addNode</span>(<span class="tok-str">"retrieve_memory"</span>, retrieveMemoryNode)
  .<span class="tok-fn">addNode</span>(<span class="tok-str">"generate"</span>, generateNode)
  .<span class="tok-fn">addNode</span>(<span class="tok-str">"extract_memory"</span>, extractMemoryNode)
  .<span class="tok-fn">addEdge</span>(START, <span class="tok-str">"check_cache"</span>)
  .<span class="tok-fn">addConditionalEdges</span>(<span class="tok-str">"check_cache"</span>, (s) =&gt;
    s.cacheHit ? <span class="tok-str">"return_cached"</span> : <span class="tok-str">"retrieve_memory"</span>
  )
  .<span class="tok-fn">addEdge</span>(<span class="tok-str">"retrieve_memory"</span>, <span class="tok-str">"generate"</span>)
  .<span class="tok-fn">addEdge</span>(<span class="tok-str">"generate"</span>, <span class="tok-str">"extract_memory"</span>)
  .<span class="tok-fn">addEdge</span>(<span class="tok-str">"return_cached"</span>, END)
  .<span class="tok-fn">addEdge</span>(<span class="tok-str">"extract_memory"</span>, END);

<span class="tok-kw">export const</span> app = graph.<span class="tok-fn">compile</span>({ checkpointer, store });</pre>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-18',
      slug: 'stateful-agent-architecture',
      number: 18,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'Architecture of a Stateful AI Agent',
      subtitle: 'How execution runtime, thread checkpointing, user memory store, and semantic cache snap together.',
      layout: 'diagram',
      speakerNotes: `This diagram shows the complete production topology.
Notice the three storage backends underneath the LangGraph runtime:
- Thread Checkpointer (Postgres/Redis): stores step-by-step execution state per thread_id.
- Long-Term Memory Store (pgvector/Qdrant): stores user-isolated semantic and episodic vectors per (tenant_id, user_id).
- Semantic Cache (Redis Vector): stores fast-path query-answer embeddings with TTL.`,
      render: (container) => {
        container.innerHTML = `
          <div id="mermaid-slide-18"></div>
          <div class="grid-3">
            <div class="card">
              <span class="tag cyan">Checkpointer</span>
              <p style="margin-top:6px;">Keyed by <code>thread_id</code>. Guarantees resume-on-crash and short-term conversation history.</p>
            </div>
            <div class="card">
              <span class="tag violet">Memory Store</span>
              <p style="margin-top:6px;">Keyed by <code>(tenant_id, user_id)</code>. Survives forever across threads and devices.</p>
            </div>
            <div class="card">
              <span class="tag emerald">Semantic Cache</span>
              <p style="margin-top:6px;">Keyed by embedding vector + policy scope. Short-circuits repeated inference.</p>
            </div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-slide-18');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart TB
              subgraph Runtime["LangGraph Runtime (Orchestration)"]
                N1["1. check_cache"] -->|Miss| N2["2. retrieve_memory"]
                N1 -->|Hit| N5["return_cached"]
                N2 --> N3["3. llm_reason & tools"]
                N3 --> N4["4. extract_memory & update_cache"]
              end
              subgraph Persistence["Storage & Acceleration Layer"]
                SC[("Semantic Cache\\nRedis Vector + TTL")]
                LTM[("Long-Term Store\\npgvector (user_id)")]
                CP[("Checkpointer\\nPostgres (thread_id)")]
              end
              N1 <-->|"Cosine ≥ τ"| SC
              N2 <-->|"Pre-filtered Top-K"| LTM
              N4 -->|"Upsert facts"| LTM
              N4 -->|"Write cache"| SC
              Runtime <-->|"Snapshot per superstep"| CP
              style SC fill:#0e2923,stroke:#34d399,color:#d1fae5
              style LTM fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style CP fill:#11223a,stroke:#38bdf8,color:#e0f2fe`,
            'Clear separation of LangGraph orchestration from Checkpointer, Memory Store, and Semantic Cache'
          );
        }
      },
    },
    {
      id: 'slide-19',
      slug: 'working-together',
      number: 19,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'How LangGraph, Agent Memory & Semantic Caching Work Together',
      subtitle: 'Inspect both execution paths side-by-side: fast-path cache hit vs personalized stateful reasoning.',
      layout: 'standard',
      speakerNotes: `Click between Path A and Path B to walk through what happens at runtime for two different developer queries:
- Path A ("How can I cancel an unpaid customer bill?"): Policy gate sees it's a stateless billing API question -> hits Semantic Cache at 91% cosine -> LangGraph routes straight to return_cached -> 14ms, 0 LLM tokens!
- Path B ("Scaffold a microservice health endpoint"): Policy gate bypasses global cache (personalized coding task) -> retrieves Alice's Rust/Axum + Postgres long-term memory + short-term thread checkpoint -> LLM generates idiomatic Rust code -> extracts any new preference!`,
      render: (container) => {
        container.innerHTML = `
          <div class="slide-tabs">
            <button class="slide-tab-btn active" data-path-tab="hit">Path A: Semantic Cache Hit (~14ms)</button>
            <button class="slide-tab-btn" data-path-tab="miss">Path B: Personalized Memory + LLM (~850ms)</button>
          </div>
          <div id="slide-19-panel"></div>
        `;

        const panel = container.querySelector<HTMLElement>('#slide-19-panel')!;
        const renderHit = () => {
          panel.innerHTML = `
            <div class="card card-accent-emerald">
              <div class="card-header">
                <span class="tag emerald">14 ms • 0 LLM Tokens</span>
                <h3 class="card-title">Query: "How can I cancel an unpaid customer bill?"</h3>
              </div>
              <div class="grid-4" style="margin-top:12px;">
                <div class="mem-item">
                  <span class="tag cyan">1. START</span>
                  <p style="margin-top:6px;">Thread checkpoint loaded (<code>step: 4</code>).</p>
                </div>
                <div class="mem-item">
                  <span class="tag emerald">2. check_cache</span>
                  <p style="margin-top:6px;">Policy: cacheable. Cosine <code>0.91 ≥ 0.85</code> vs <em>"void a customer invoice"</em>.</p>
                </div>
                <div class="mem-item">
                  <span class="tag emerald">3. return_cached</span>
                  <p style="margin-top:6px;">Conditional edge skips LLM &amp; LTM nodes completely.</p>
                </div>
                <div class="mem-item">
                  <span class="tag cyan">4. END</span>
                  <p style="margin-top:6px;">Appends reply to thread checkpoint #5.</p>
                </div>
              </div>
            </div>
          `;
        };

        const renderMiss = () => {
          panel.innerHTML = `
            <div class="card card-accent-violet">
              <div class="card-header">
                <span class="tag amber">850 ms • Personalized</span>
                <h3 class="card-title">Query: "What language should I use for my new microservice?"</h3>
              </div>
              <div class="grid-4" style="margin-top:12px;">
                <div class="mem-item">
                  <span class="tag amber">1. check_cache</span>
                  <p style="margin-top:6px;">Contains personal pronoun (<code>"my"</code>) → safely bypasses global cache.</p>
                </div>
                <div class="mem-item">
                  <span class="tag violet">2. retrieve_memory</span>
                  <p style="margin-top:6px;">Pre-filtered <code>user_id="alice"</code> fetches <em>"Prefers Rust (Axum + Tokio)"</em>.</p>
                </div>
                <div class="mem-item">
                  <span class="tag cyan">3. generate_response</span>
                  <p style="margin-top:6px;">Combines short-term thread + LTM to recommend Rust + Axum.</p>
                </div>
                <div class="mem-item">
                  <span class="tag emerald">4. extract &amp; END</span>
                  <p style="margin-top:6px;">Skips global cache write; commits checkpoint #6.</p>
                </div>
              </div>
            </div>
          `;
        };

        renderHit();
        container.querySelectorAll<HTMLButtonElement>('[data-path-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            container.querySelectorAll('[data-path-tab]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.pathTab === 'hit') renderHit();
            else renderMiss();
          });
        });
      },
    },
    {
      id: 'slide-20',
      slug: 'live-demo',
      number: 20,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'Interactive Lab: Stateful Agent, Memory & Semantic Cache',
      subtitle: 'Test user isolation, new-thread short-term resets, persistent localStorage LTM, cosine thresholds, and LangGraph routing live.',
      layout: 'demo',
      speakerNotes: `Live demonstration checklist for the audience:
1. Click "Personalized Stack Query" as Alice -> observe global cache bypass, retrieval of Alice's Rust preference, and Thread State JSON.
2. Switch User Scope to Bob Rivera -> run the exact same query -> observe strict user isolation (Bob gets TypeScript/React!).
3. Click "Paraphrased FAQ (Cache Hit)" or "Support Billing Paraphrase" -> watch LangGraph short-circuit in 14ms via return_cached!
4. Click "Save New Preference" -> watch extract_memory persist to localStorage -> click "New Thread (Keep LTM)" to wipe short-term memory, then ask about CLI tools to prove cross-session persistence!`,
      render: (container) => {
        return mountInteractiveDemo(container);
      },
    },
  ];
}
