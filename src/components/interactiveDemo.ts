import type {
  AgentThreadState,
  GraphExecutionStep,
} from '../types/presentation.ts';
import {
  DEMO_USERS,
  deleteLongTermMemory,
  loadLongTermMemories,
  resetLongTermMemories,
} from '../engine/memoryStore.ts';
import {
  loadSemanticCache,
  resetSemanticCache,
} from '../engine/semanticCache.ts';
import { formatVectorPreview } from '../engine/vectorEngine.ts';
import { runLangGraphTurn } from '../engine/langGraphSim.ts';
import { iconSvgString } from './iconHelper.ts';

const PRESET_QUERIES = [
  {
    label: 'Personalized Stack Query',
    query: 'What language should I use for my new microservice?',
  },
  {
    label: 'Paraphrased FAQ (Cache Hit)',
    query: 'Explain cosine similarity in vector search',
  },
  {
    label: 'Support Billing Paraphrase (Cache Hit)',
    query: 'How can I cancel an unpaid customer bill?',
  },
  {
    label: 'Save New Preference',
    query: 'Remember I prefer Go for CLI tools',
  },
  {
    label: 'Episodic Incident Recall',
    query: 'What did we discuss about Redis last week?',
  },
  {
    label: 'Short-Term Thread Recall',
    query: 'What did I just ask you earlier in this thread?',
  },
];

export function mountInteractiveDemo(container: HTMLElement): () => void {
  let activeUserId = 'alice';
  let cacheThreshold = 0.85;
  let activeInspectorTab: 'ltm' | 'cache' | 'state' = 'ltm';
  let isRunning = false;

  const createFreshState = (userId: string): AgentThreadState => ({
    threadId: `thread-${userId}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    messages: [],
    checkpointStep: 0,
    lastCacheHit: false,
    lastSimilarityScore: null,
    retrievedMemoryIds: [],
  });

  let state: AgentThreadState = createFreshState(activeUserId);
  let lastSteps: GraphExecutionStep[] = [
    { node: 'START', status: 'pending', detail: 'Awaiting query', durationMs: 0 },
    { node: 'check_cache', status: 'pending', detail: 'Semantic cache check', durationMs: 0 },
    { node: 'return_cached', status: 'pending', detail: 'Fast-path response', durationMs: 0 },
    { node: 'retrieve_memory', status: 'pending', detail: 'User-isolated vector store', durationMs: 0 },
    { node: 'generate_response', status: 'pending', detail: 'Simulated LLM', durationMs: 0 },
    { node: 'extract_memory', status: 'pending', detail: 'Extract durable facts', durationMs: 0 },
    { node: 'update_cache', status: 'pending', detail: 'Store cacheable reply', durationMs: 0 },
    { node: 'END', status: 'pending', detail: 'Commit checkpoint', durationMs: 0 },
  ];

  let totalQueries = 0;
  let cacheHits = 0;

  const renderInspectorBody = (): string => {
    if (activeInspectorTab === 'ltm') {
      const allMemories = loadLongTermMemories();
      const userMems = allMemories.filter((m) => m.userId === activeUserId);
      const otherCount = allMemories.length - userMems.length;
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="tag violet">Namespace: ("memories", "${activeUserId}")</span>
          <span style="font-size:0.72rem; color:var(--text-muted);">${otherCount} isolated from other user</span>
        </div>
        ${
          userMems.length === 0
            ? `<div style="color:var(--text-muted); padding:12px 0;">No long-term memories stored for ${activeUserId}.</div>`
            : userMems
                .map(
                  (m) => `
            <div class="mem-item">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span class="tag ${m.kind === 'preference' ? 'cyan' : m.kind === 'episodic' ? 'amber' : 'emerald'}">${m.kind}</span>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted);">reads: ${m.accessCount}</span>
                  <button class="demo-btn-sm" data-del-mem="${m.id}" title="Delete memory">×</button>
                </div>
              </div>
              <div style="margin-top:6px; color:var(--text-primary);">${m.content}</div>
              <div style="margin-top:4px; font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted);">vec: ${formatVectorPreview(m.vector, 5)}</div>
            </div>
          `
                )
                .join('')
        }
      `;
    }

    if (activeInspectorTab === 'cache') {
      const entries = loadSemanticCache();
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="tag emerald">Semantic Cache (${entries.length} entries)</span>
          <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);">τ ≥ ${(cacheThreshold * 100).toFixed(0)}%</span>
        </div>
        ${entries
          .map(
            (e) => `
          <div class="mem-item">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="tag ${e.scope === 'global' ? 'emerald' : 'cyan'}">scope: ${e.scope}</span>
              <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--accent-emerald);">hits: ${e.hits}</span>
            </div>
            <div style="margin-top:6px; font-weight:600; color:var(--text-primary);">Q: ${e.query}</div>
            <div style="margin-top:4px; color:var(--text-secondary); font-size:0.76rem;">A: ${e.response.slice(0, 140)}${e.response.length > 140 ? '…' : ''}</div>
          </div>
        `
          )
          .join('')}
      `;
    }

    const sanitizedState = {
      thread_id: state.threadId,
      user_id: state.userId,
      checkpoint_step: state.checkpointStep,
      short_term_messages_count: state.messages.length,
      last_cache_hit: state.lastCacheHit,
      last_similarity_score:
        state.lastSimilarityScore !== null ? Number(state.lastSimilarityScore.toFixed(3)) : null,
      retrieved_memory_ids: state.retrievedMemoryIds,
      short_term_buffer: state.messages.map((m) => ({
        role: m.role,
        preview: m.content.slice(0, 64) + (m.content.length > 64 ? '…' : ''),
      })),
    };
    return `<pre style="margin:0; font-family:var(--font-mono); font-size:0.74rem; color:#cbd5e1; white-space:pre-wrap;">${JSON.stringify(sanitizedState, null, 2)}</pre>`;
  };

  const render = () => {
    const hitRate = totalQueries > 0 ? Math.round((cacheHits / totalQueries) * 100) : 0;

    container.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="tag amber">
          ${iconSvgString('cpu', 13)}
          <span>SIMULATED LOCAL ENGINE • Deterministic 64-d Embeddings + localStorage Persistence (Zero API Keys)</span>
        </div>
        <div style="display:flex; gap:10px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary);">
          <span>Queries: <strong style="color:var(--text-primary);">${totalQueries}</strong></span>
          <span>Cache Hits: <strong style="color:var(--accent-emerald);">${cacheHits} (${hitRate}%)</strong></span>
        </div>
      </div>

      <div class="demo-shell">
        <!-- Left: Conversation & Controls -->
        <div class="demo-panel">
          <div class="demo-panel-head">
            <div style="display:flex; align-items:center; gap:8px;">
              ${iconSvgString('bot', 16)}
              <strong style="font-size:0.88rem;">Stateful Engineering Assistant</strong>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="demo-btn-sm" id="demo-new-thread" title="Clear short-term buffer, keep long-term memory">
                New Thread (Keep LTM)
              </button>
              <button class="demo-btn-sm" id="demo-reset-all" title="Reset seed memories and cache">
                Reset Storage
              </button>
            </div>
          </div>

          <div class="demo-controls-row">
            <label for="demo-user-select" style="color:var(--text-muted);">User Scope:</label>
            <select id="demo-user-select" class="demo-select">
              ${DEMO_USERS.map(
                (u) => `<option value="${u.id}" ${u.id === activeUserId ? 'selected' : ''}>${u.name} (${u.role})</option>`
              ).join('')}
            </select>

            <label for="demo-threshold" style="color:var(--text-muted); margin-left:auto;">Cache τ:</label>
            <input id="demo-threshold" type="range" min="0.60" max="0.95" step="0.01" value="${cacheThreshold}" style="width:86px;" />
            <span id="demo-threshold-val" style="font-family:var(--font-mono); color:var(--accent-cyan); min-width:38px;">${cacheThreshold.toFixed(2)}</span>
          </div>

          <div class="demo-chat-log" id="demo-chat-log">
            ${
              state.messages.length === 0
                ? `<div style="color:var(--text-muted); font-size:0.82rem; padding:12px 4px;">
                    Thread <code style="color:var(--accent-cyan);">${state.threadId}</code> initialized for <strong>${activeUserId}</strong>.
                    Click a sample query below or enter your own engineering question to watch LangGraph, Semantic Cache, and Long-Term Memory interact.
                  </div>`
                : state.messages
                    .map((m) => {
                      if (m.role === 'user') {
                        return `<div class="chat-msg user">${m.content}</div>`;
                      }
                      const meta = m.meta;
                      return `
                        <div class="chat-msg assistant">
                          <div>${m.content}</div>
                          ${
                            meta
                              ? `<div class="chat-meta-row">
                                  <span class="tag ${meta.cacheHit ? 'emerald' : 'amber'}">${meta.cacheHit ? 'CACHE HIT' : 'CACHE MISS → LLM'}</span>
                                  <span class="tag">${meta.latencyMs ?? 0} ms</span>
                                  ${
                                    meta.retrievedMemories && meta.retrievedMemories.length > 0
                                      ? `<span class="tag violet">LTM: ${meta.retrievedMemories.length} retrieved</span>`
                                      : ''
                                  }
                                  ${
                                    meta.extractedMemory
                                      ? `<span class="tag cyan">Saved LTM</span>`
                                      : ''
                                  }
                                </div>`
                              : ''
                          }
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>

          <div class="preset-chips">
            ${PRESET_QUERIES.map(
              (p) => `<button class="preset-chip" data-preset-query="${p.query.replace(/"/g, '&quot;')}">${p.label}</button>`
            ).join('')}
          </div>

          <form class="demo-compose" id="demo-form">
            <input
              id="demo-query-input"
              class="demo-input"
              type="text"
              placeholder="Ask a coding/architecture question or say 'Remember I prefer...'"
              ${isRunning ? 'disabled' : ''}
            />
            <button type="submit" class="btn-primary" style="padding:7px 14px; font-size:0.82rem;" ${isRunning ? 'disabled' : ''}>
              ${iconSvgString('send', 14)}
              <span>${isRunning ? 'Running...' : 'Run'}</span>
            </button>
          </form>
        </div>

        <!-- Right: LangGraph Workflow & State Inspector -->
        <div class="demo-panel">
          <div class="demo-panel-head">
            <div style="display:flex; align-items:center; gap:8px;">
              ${iconSvgString('workflow', 16)}
              <strong style="font-size:0.88rem;">LangGraph Execution & Memory Inspector</strong>
            </div>
            <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);">checkpoint #${state.checkpointStep}</span>
          </div>

          <div class="graph-flow-vis">
            ${lastSteps
              .map(
                (s, idx) => `
              <span class="graph-node-pill ${s.status}" title="${s.detail}">${s.node}${s.durationMs > 0 ? ` (${s.durationMs}ms)` : ''}</span>
              ${idx < lastSteps.length - 1 ? '<span style="color:var(--text-muted); font-size:0.7rem;">→</span>' : ''}
            `
              )
              .join('')}
          </div>

          <div style="padding:8px 14px; border-bottom:1px solid var(--border-subtle); background:rgba(10,15,25,0.45); font-family:var(--font-mono); font-size:0.73rem; color:var(--text-secondary);">
            ${
              lastSteps.find((s) => s.status === 'active')?.detail ??
              lastSteps[1]?.detail ??
              'Ready'
            }
          </div>

          <div class="inspector-tabs">
            <button class="inspector-tab ${activeInspectorTab === 'ltm' ? 'active' : ''}" data-tab="ltm">Long-Term Memory</button>
            <button class="inspector-tab ${activeInspectorTab === 'cache' ? 'active' : ''}" data-tab="cache">Semantic Cache</button>
            <button class="inspector-tab ${activeInspectorTab === 'state' ? 'active' : ''}" data-tab="state">Thread State JSON</button>
          </div>

          <div class="inspector-content" id="demo-inspector-body">
            ${renderInspectorBody()}
          </div>
        </div>
      </div>
    `;

    // Scroll chat to bottom
    const chatLog = container.querySelector('#demo-chat-log');
    if (chatLog) {
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    // Bind events
    container.querySelector('#demo-user-select')?.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      activeUserId = target.value;
      state = createFreshState(activeUserId);
      render();
    });

    const thresholdSlider = container.querySelector<HTMLInputElement>('#demo-threshold');
    thresholdSlider?.addEventListener('input', () => {
      cacheThreshold = Number(thresholdSlider.value);
      const valSpan = container.querySelector('#demo-threshold-val');
      if (valSpan) valSpan.textContent = cacheThreshold.toFixed(2);
    });
    thresholdSlider?.addEventListener('change', () => render());

    container.querySelector('#demo-new-thread')?.addEventListener('click', () => {
      state = createFreshState(activeUserId);
      render();
    });

    container.querySelector('#demo-reset-all')?.addEventListener('click', () => {
      resetLongTermMemories();
      resetSemanticCache();
      totalQueries = 0;
      cacheHits = 0;
      state = createFreshState(activeUserId);
      render();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInspectorTab = btn.dataset.tab as 'ltm' | 'cache' | 'state';
        render();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-del-mem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delMem;
        if (id) {
          deleteLongTermMemory(id);
          render();
        }
      });
    });

    const submitQuery = async (queryText: string) => {
      const trimmed = queryText.trim();
      if (!trimmed || isRunning) return;
      isRunning = true;
      totalQueries += 1;
      render();

      const result = await runLangGraphTurn(trimmed, state, cacheThreshold, {
        onStepUpdate: (steps, snapshot) => {
          lastSteps = steps;
          state = snapshot;
          render();
        },
      });

      state = result.nextState;
      lastSteps = result.steps;
      if (result.assistantMessage.meta?.cacheHit) {
        cacheHits += 1;
      }
      isRunning = false;
      render();
    };

    container.querySelectorAll<HTMLButtonElement>('[data-preset-query]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.presetQuery;
        if (q) void submitQuery(q);
      });
    });

    container.querySelector('#demo-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = container.querySelector<HTMLInputElement>('#demo-query-input');
      if (input && input.value.trim()) {
        const val = input.value;
        input.value = '';
        void submitQuery(val);
      }
    });
  };

  render();
  return () => {
    // No external intervals to tear down
  };
}
