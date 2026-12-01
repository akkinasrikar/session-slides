import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';
import { renderMermaidDiagram } from '../components/mermaidRenderer.ts';
import { cosineSimilarity, embedText, formatVectorPreview } from '../engine/vectorEngine.ts';

export function createSection3Slides(): SlideDefinition[] {
  return [
    {
      id: 'slide-11',
      slug: 'what-is-semantic-caching',
      number: 11,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'What Is Semantic Caching?',
      subtitle: 'Caching LLM responses by semantic intent (embedding similarity) rather than exact character-for-character keys.',
      layout: 'standard',
      speakerNotes: `In traditional backend engineering, Redis caches exact keys like hash("How do I void an invoice?"). If the next customer asks "How can I cancel an unpaid customer bill?", a traditional cache gets a 0% hit rate because the strings differ completely.
Semantic caching embeds incoming queries into a dense vector space and checks if a cached query lies within similarity threshold tau (e.g., cosine >= 0.88). If so, we return the cached answer in ~15ms and spend $0 on LLM tokens.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-emerald">
              <div class="card-header">
                <div class="card-icon emerald">${iconSvgString('zap', 18)}</div>
                <h3 class="card-title">Same Intent, Different Phrasing</h3>
              </div>
              <div class="mem-item">
                <span class="tag emerald">Cached Query (Miss → Stored)</span>
                <div style="margin-top:6px; color:var(--text-primary);">"How do I void a customer invoice in the billing API?"</div>
              </div>
              <div class="mem-item">
                <span class="tag cyan">New Incoming Query (Paraphrased)</span>
                <div style="margin-top:6px; color:var(--text-primary);">"How can I cancel an unpaid customer bill?"</div>
              </div>
              <div class="callout emerald" style="margin-top:8px;">
                ${iconSvgString('check', 18)}
                <div><strong>Semantic Cache HIT:</strong> Cosine similarity = <strong>0.91 ≥ τ (0.85)</strong> → Returned in <strong>14ms</strong> without calling the LLM.</div>
              </div>
            </div>

            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('shield', 18)}</div>
                <h3 class="card-title">Remember: Cache ≠ Memory</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Semantic Cache</strong> is an <em>optimization layer</em> that skips LLM inference for equivalent, repeatable questions (API docs, billing policies, troubleshooting FAQs).</li>
                <li><strong>Agent Memory</strong> is a <em>personalization layer</em> that injects user-specific facts into the LLM prompt.</li>
                <li><strong>Rule of thumb:</strong> Never serve a global cached answer for queries that depend on private user state or mutable real-time data!</li>
              </ul>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-12',
      slug: 'traditional-vs-semantic-cache',
      number: 12,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'Traditional Caching vs Semantic Caching',
      subtitle: 'Moving from exact SHA-256 string matching to approximate nearest-neighbor (ANN) vector lookup.',
      layout: 'standard',
      speakerNotes: `Notice the trade-offs in this comparison table. Exact-match caching has O(1) lookup and zero false positives, so you should actually keep it as an L1 cache right in front of your L2 semantic cache!
An L1 Redis exact hash check takes <1ms. Only on an L1 miss do you compute an embedding (~8-15ms) and query the L2 HNSW vector cache.`,
      render: (container) => {
        container.innerHTML = `
          <table class="tech-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Traditional Exact Cache (L1)</th>
                <th>Semantic Cache (L2)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Lookup Key</strong></td>
                <td>Exact hash: <code>SHA256(normalized_prompt)</code></td>
                <td>Dense vector: <code>embed(prompt) ∈ ℝ^d</code></td>
              </tr>
              <tr>
                <td><strong>Hit Condition</strong></td>
                <td>Byte-for-byte equality</td>
                <td><code>cosine(q, k) ≥ τ</code> (e.g., <code>0.88</code>)</td>
              </tr>
              <tr>
                <td><strong>Paraphrase Hit Rate</strong></td>
                <td>Near 0% on natural language</td>
                <td>High (typically 25%–55% on FAQ/support)</td>
              </tr>
              <tr>
                <td><strong>Lookup Latency</strong></td>
                <td>&lt; 1 ms (Redis GET)</td>
                <td>10–30 ms (Embedding + HNSW vector search)</td>
              </tr>
              <tr>
                <td><strong>Risk Profile</strong></td>
                <td>Zero semantic false positives</td>
                <td>False positives on negations / subtle parameters</td>
              </tr>
            </tbody>
          </table>

          <div class="callout">
            ${iconSvgString('layers', 18)}
            <div>
              <strong>Production Pattern:</strong> Stack them! Run <strong>L1 Exact Hash (Redis)</strong> → <strong>L2 Semantic Vector Cache (Redis Vector / pgvector / Qdrant)</strong> → <strong>L3 LLM Inference</strong>.
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-13',
      slug: 'embeddings-and-similarity',
      number: 13,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'How Embeddings & Vector Similarity Search Work',
      subtitle: 'Interactive demo: test live cosine similarity scores across paraphrases, unrelated queries, and negation traps.',
      layout: 'split',
      speakerNotes: `Let's make vector math concrete. Embeddings map text into high-dimensional space (e.g., 1536 dimensions). If vectors are L2-normalized, cosine similarity is just a dot product.
Click the preset pairs on the right to see our local deterministic vector engine compute cosine similarity live—especially look at Pair 3 ("Enable MFA" vs "Disable MFA") which illustrates why raw cosine similarity alone can trigger dangerous false positives in production!`,
      render: (container) => {
        const pairs = [
          {
            label: 'Paraphrase (Support)',
            a: 'How do I void a customer invoice in the billing API?',
            b: 'How can I cancel an unpaid customer bill?',
          },
          {
            label: 'Paraphrase (Tech Docs)',
            a: 'How does cosine similarity work in vector search?',
            b: 'Explain cosine similarity in vector search',
          },
          {
            label: 'Negation Trap!',
            a: 'How do I enable MFA for an admin account?',
            b: 'How do I disable MFA for an admin account?',
          },
          {
            label: 'Unrelated Queries',
            a: 'How do I handle Postgres connection pooling in serverless?',
            b: 'Which frontend testing library does Bob prefer?',
          },
        ];

        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('search', 18)}</div>
                  <h3 class="card-title">Cosine Similarity Math</h3>
                </div>
                <p>Measures directional alignment between two vectors <code>A</code> and <code>B</code> regardless of sentence length:</p>
                <div style="margin:10px 0; padding:10px 12px; border-radius:8px; background:var(--bg-code); font-family:var(--font-mono); font-size:0.86rem; color:var(--accent-cyan);">
                  sim(A, B) = (A · B) / (||A|| · ||B||)
                </div>
                <ul class="clean-list">
                  <li><strong>HNSW Index:</strong> Sub-linear approximate nearest neighbor search across millions of cached prompts.</li>
                  <li><strong>Threshold τ:</strong> Controls precision vs recall (typically <code>0.85–0.94</code>).</li>
                </ul>
              </div>
            </div>

            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('activity', 18)}</div>
                <h3 class="card-title">Live Vector Similarity Lab</h3>
              </div>
              <div class="slide-tabs" id="sim-pair-buttons">
                ${pairs
                  .map(
                    (p, i) => `<button class="slide-tab-btn ${i === 0 ? 'active' : ''}" data-pair-idx="${i}">${p.label}</button>`
                  )
                  .join('')}
              </div>
              <div id="sim-result-box"></div>
            </div>
          </div>
        `;

        const resultBox = container.querySelector<HTMLElement>('#sim-result-box')!;
        const renderPair = (idx: number) => {
          const p = pairs[idx];
          const va = embedText(p.a);
          const vb = embedText(p.b);
          const score = cosineSimilarity(va, vb);
          const hit = score >= 0.85;
          const isNegation = p.label.includes('Negation');

          resultBox.innerHTML = `
            <div class="mem-item">
              <div style="font-size:0.74rem; color:var(--text-muted);">Query A</div>
              <div style="color:var(--text-primary); margin-top:2px;">${p.a}</div>
              <div style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${formatVectorPreview(va, 5)}</div>
            </div>
            <div class="mem-item">
              <div style="font-size:0.74rem; color:var(--text-muted);">Query B</div>
              <div style="color:var(--text-primary); margin-top:2px;">${p.b}</div>
              <div style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${formatVectorPreview(vb, 5)}</div>
            </div>
            <div class="callout ${isNegation ? 'rose' : hit ? 'emerald' : 'amber'}" style="margin-top:8px;">
              <div>
                <strong>Cosine Score: ${(score * 100).toFixed(1)}%</strong> (τ = 85%) →
                ${
                  isNegation
                    ? '<strong style="color:var(--accent-rose);">DANGER: High overlap despite opposite intent ("enable" vs "disable")! Requires keyword/cross-encoder guard.</strong>'
                    : hit
                      ? '<strong style="color:var(--accent-emerald);">CACHE HIT — Serve cached response</strong>'
                      : '<strong style="color:var(--accent-amber);">CACHE MISS — Route to LLM</strong>'
                }
              </div>
            </div>
          `;
        };

        renderPair(0);
        container.querySelectorAll<HTMLButtonElement>('[data-pair-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            container.querySelectorAll('#sim-pair-buttons .slide-tab-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            renderPair(Number(btn.dataset.pairIdx));
          });
        });
      },
    },
    {
      id: 'slide-14',
      slug: 'semantic-cache-architecture',
      number: 14,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'Semantic Cache Architecture: Hit, Miss & LLM Fallback',
      subtitle: 'Policy-gated cache lookup ensures fast hits for shared queries while isolating personalized or sensitive requests.',
      layout: 'diagram',
      speakerNotes: `Look at the policy gate before the cache lookup:
Not every query should touch a shared semantic cache! If the prompt depends on user-specific memory, auth permissions, or live database state (like "What language did I say I prefer?" or "Check my open tickets"), we bypass the global cache or scope the cache strictly to user_id.
On a cache miss for a stateless/public query, we run the LLM and asynchronously populate the vector cache with a TTL.`,
      render: (container) => {
        container.innerHTML = `
          <div id="mermaid-slide-14"></div>

          <div class="grid-3">
            <div class="card card-accent-cyan">
              <h3 class="card-title">1. Policy &amp; Scope Gate</h3>
              <p>Classify whether the query is global-cacheable (docs/FAQ) or user-private (bypass global cache).</p>
            </div>
            <div class="card card-accent-emerald">
              <h3 class="card-title">2. Cache Hit (score ≥ τ)</h3>
              <p>Return cached response immediately (~15ms), increment hit telemetry, and skip LLM inference.</p>
            </div>
            <div class="card card-accent-amber">
              <h3 class="card-title">3. Cache Miss → Fallback</h3>
              <p>Run full Agent Memory + LLM pipeline, stream response to user, and async-write <code>(vec, answer, TTL)</code>.</p>
            </div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-slide-14');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart TD
              IN["Incoming Query"] --> POL{"Cacheable &\\nNon-Personal?"}
              POL -->|"No (User-Specific)"| LLM["Bypass Global Cache → Agent Memory + LLM"]
              POL -->|"Yes"| EMB["Compute Query Embedding"]
              EMB --> VDB["ANN Search (Redis / pgvector)"]
              VDB --> CHK{"Cosine ≥ τ\\n& Guard Pass?"}
              CHK -->|"HIT"| RET["Return Cached Response (~15ms)"]
              CHK -->|"MISS"| LLM
              LLM --> WR["Async Write to Cache (with TTL)"]
              style RET fill:#0e2923,stroke:#34d399,color:#d1fae5
              style LLM fill:#271e12,stroke:#fbbf24,color:#fef3c7`,
            'Semantic cache request lifecycle with policy gate and async write-back'
          );
        }
      },
    },
    {
      id: 'slide-15',
      slug: 'cache-tradeoffs',
      number: 15,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'Benefits, Trade-offs & Production Considerations',
      subtitle: 'What breaks when teams deploy semantic caching naively — and how to engineer around it.',
      layout: 'standard',
      speakerNotes: `Let's cover the real production gotchas so you don't learn them during an outage:
1. Negation & Parameter Sensitivity: "Enable MFA" vs "Disable MFA", or "PostgreSQL 14" vs "PostgreSQL 16" often score >0.92 cosine! Fix: verify entity/negation tokens or run a fast cross-encoder reranker on borderline hits.
2. Stale Answers on Code/Doc Deployments: Tie cache TTL or version tags (doc_version=v2.4) to CI/CD releases so stale API answers purge automatically.
3. Privacy / Cross-Tenant Leakage: Never write responses containing PII or user memories into an unscoped cache.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-emerald">
              <div class="card-header">
                <div class="card-icon emerald">${iconSvgString('check', 18)}</div>
                <h3 class="card-title">Measured Production Benefits</h3>
              </div>
              <ul class="clean-list">
                <li><strong>10x–80x Faster P50/P95:</strong> ~15ms vector lookup vs ~1,200ms LLM generation.</li>
                <li><strong>30%–60% Token Cost Reduction:</strong> Dramatic savings on repetitive developer docs &amp; support queries.</li>
                <li><strong>Rate-Limit Shielding:</strong> Absorbs traffic bursts without hitting upstream LLM RPM/TPM quotas.</li>
              </ul>
            </div>

            <div class="card card-accent-rose">
              <div class="card-header">
                <div class="card-icon rose">${iconSvgString('alert', 18)}</div>
                <h3 class="card-title">Critical Pitfalls &amp; Mitigations</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Negation &amp; Version Collisions:</strong> Add keyword/entity checks (e.g., <code>enable</code> vs <code>disable</code>, version numbers) or a lightweight cross-encoder verify step.</li>
                <li><strong>Stale Knowledge:</strong> Namespace cache keys by <code>release_sha</code> or <code>docs_version</code> + enforce TTLs.</li>
                <li><strong>Cross-User Data Leakage:</strong> Redact PII before caching; scope personalized caches strictly by <code>tenant_id + user_id</code>.</li>
              </ul>
            </div>
          </div>

          <div class="callout amber">
            ${iconSvgString('key', 18)}
            <div>
              <strong>Threshold Tuning Rule:</strong> Start conservative (<code>τ = 0.90–0.93</code>) and log borderline misses (<code>0.82–0.89</code>) offline before lowering <code>τ</code>. False positives destroy user trust faster than cache misses cost tokens.
            </div>
          </div>
        `;
      },
    },
  ];
}
