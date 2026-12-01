import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';

export function createSection5Slides(onNavigateSlug: (slug: string) => void): SlideDefinition[] {
  return [
    {
      id: 'slide-21',
      slug: 'production-takeaways',
      number: 21,
      section: 'Engineering Takeaways',
      sectionIndex: 5,
      title: 'Production Architecture, Best Practices & Key Takeaways',
      subtitle: 'Engineering checklist for shipping reliable, privacy-safe, cost-efficient stateful AI agents.',
      layout: 'standard',
      speakerNotes: `Let's wrap up with the concrete checklist you can take back to your engineering teams on Monday:
1. Keep the three concerns decoupled: LangGraph for execution & thread checkpoints, Store/Vector DB for user-isolated memory, and Semantic Cache for shared stateless speedups.
2. Pre-filter tenant_id and user_id before ANN vector similarity search, and redact PII before caching.
3. Guard semantic cache hits against negation/parameter collisions and version cache keys with your docs/API release SHA.
4. Measure everything: cache hit rate, false-positive audit rate, memory retrieval precision@k, and P95 latency.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('shield', 18)}</div>
                <h3 class="card-title">Security, Privacy &amp; Isolation</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Pre-Filter Always:</strong> Enforce <code>tenant_id</code> and <code>user_id</code> inside the vector index query before computing top-K.</li>
                <li><strong>Cache Scoping Gate:</strong> Never write personalized or auth-gated answers into a shared global semantic cache.</li>
                <li><strong>PII Scrubbing &amp; Right-to-Forget:</strong> Redact secrets/PII pre-embedding; expose delete-by-<code>user_id</code> endpoints.</li>
              </ul>
            </div>

            <div class="card card-accent-emerald">
              <div class="card-header">
                <div class="card-icon emerald">${iconSvgString('activity', 18)}</div>
                <h3 class="card-title">Reliability &amp; Observability</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Async Memory Writes:</strong> Consolidate and upsert facts off the critical response stream.</li>
                <li><strong>Conservative Cache Thresholds:</strong> Start at <code>τ ≥ 0.90</code> + negation/entity guards; tag cache entries with <code>release_sha</code>.</li>
                <li><strong>Track 4 Core Metrics:</strong> Cache Hit %, Cache False-Positive %, Memory Precision@K, and P95 Latency.</li>
              </ul>
            </div>
          </div>

          <div class="callout emerald">
            ${iconSvgString('check', 18)}
            <div>
              <strong>Golden Rule:</strong> Use <strong>Semantic Caching</strong> to skip work you already solved, <strong>Agent Memory</strong> to remember who you are serving, and <strong>LangGraph</strong> to guarantee every step is resumable and observable.
            </div>
          </div>
        `;
      },
    },
    {
      id: 'slide-22',
      slug: 'qa',
      number: 22,
      section: 'Engineering Takeaways',
      sectionIndex: 5,
      title: 'Q&A — Thank You!',
      subtitle: 'Let’s discuss architecture trade-offs, evaluation strategies, or explore the live simulator together.',
      layout: 'qa',
      speakerNotes: `Thank you! We now have time for questions. I can also jump back to Slide 20 (press D) to test any audience queries live in the LangGraph + Memory + Semantic Cache simulator.`,
      render: (container) => {
        container.innerHTML = `
          <div class="hero-slide" style="align-items:center; text-align:center;">
            <div class="hero-badge">
              ${iconSvgString('help', 14)}
              <span>Open Floor • Questions &amp; Live Experiments</span>
            </div>
            <h2 class="hero-title" style="max-width:none; font-size:clamp(2.2rem, 4vw, 3.3rem);">Thank You! Any Questions?</h2>
            <p class="hero-subtitle" style="max-width:56ch;">
              Remember, Retrieve, and Optimize — with clean boundaries between <strong>LangGraph</strong>, <strong>Agent Memory</strong>, and <strong>Semantic Caching</strong>.
            </p>

            <div class="grid-3" style="width:100%; text-align:left; margin-top:8px;">
              <div class="card card-accent-violet">
                <h3 class="card-title">Agent Memory</h3>
                <p>Short-term thread buffer + persistent, user-isolated episodic &amp; semantic vectors.</p>
              </div>
              <div class="card card-accent-emerald">
                <h3 class="card-title">Semantic Caching</h3>
                <p>Vector-similarity fast path with policy gates, TTLs, and negation guardrails.</p>
              </div>
              <div class="card card-accent-cyan">
                <h3 class="card-title">LangGraph</h3>
                <p>Typed state, conditional edges, cyclic tool loops, and durable thread checkpoints.</p>
              </div>
            </div>

            <div class="hero-actions" style="justify-content:center; margin-top:12px;">
              <button class="btn-primary" id="qa-demo-btn">
                ${iconSvgString('play', 15)}
                <span>Open Interactive Lab (D)</span>
              </button>
              <button class="btn-secondary" id="qa-restart-btn">
                ${iconSvgString('reset', 15)}
                <span>Back to Title</span>
              </button>
            </div>
          </div>
        `;
        container.querySelector('#qa-demo-btn')?.addEventListener('click', () => onNavigateSlug('live-demo'));
        container.querySelector('#qa-restart-btn')?.addEventListener('click', () => onNavigateSlug('title'));
      },
    },
  ];
}
