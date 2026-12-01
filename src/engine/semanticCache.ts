import type { SemanticCacheEntry } from '../types/presentation.ts';
import { cosineSimilarity, embedText } from './vectorEngine.ts';

const CACHE_STORAGE_KEY = 'session_slides_cache_v1';
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function createSeedCache(): SemanticCacheEntry[] {
  const seeds: Array<{ query: string; response: string; scope: 'global' | string }> = [
    {
      scope: 'global',
      query: 'How does cosine similarity work in vector search?',
      response:
        'Cosine similarity measures the cosine of the angle between two embedding vectors: (A · B) / (||A|| ||B||). With L2-normalized embeddings, it reduces to a fast dot product returning 0..1 for non-negative or -1..1 for general embeddings, capturing semantic orientation independent of text length.',
    },
    {
      scope: 'global',
      query: 'What is the difference between LangGraph Checkpointer and Store?',
      response:
        'A LangGraph Checkpointer persists thread-scoped graph state after every superstep (short-term conversation history, human-in-the-loop pause/resume, time-travel). A LangGraph Store persists cross-thread long-term memories partitioned by namespace (e.g., user_id) across sessions.',
    },
    {
      scope: 'global',
      query: 'How do I handle Postgres connection pooling in serverless functions?',
      response:
        'Place a transaction-mode pooler like PgBouncer or Supavisor in front of PostgreSQL, keep per-invocation pool size at 1, disable prepared statements if using transaction pooling, and enforce tight idle timeouts so ephemeral serverless containers do not exhaust max_connections.',
    },
    {
      scope: 'global',
      query: 'How do I void a customer invoice in the billing API?',
      response:
        'Send POST /v1/invoices/{invoice_id}/void with an Idempotency-Key header. Only finalized, unpaid invoices can be voided; already-paid invoices require issuing a CreditNote via POST /v1/credit_notes.',
    },
  ];

  return seeds.map((s, idx) => ({
    id: `cache-seed-${idx + 1}`,
    scope: s.scope,
    query: s.query,
    response: s.response,
    vector: embedText(s.query),
    hits: idx === 0 ? 4 : 1,
    createdAt: Date.now() - 3600000 * (idx + 1),
    ttlMs: DEFAULT_TTL_MS,
  }));
}

export function loadSemanticCache(): SemanticCacheEntry[] {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedCache();
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as SemanticCacheEntry[];
  } catch {
    return createSeedCache();
  }
}

export function saveSemanticCache(entries: SemanticCacheEntry[]): void {
  try {
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

export function resetSemanticCache(): SemanticCacheEntry[] {
  const seeded = createSeedCache();
  saveSemanticCache(seeded);
  return seeded;
}

// Queries referencing user-specific memory or mutable personal context must bypass global cache
export function isQueryGloballyCacheable(query: string): { cacheable: boolean; reason: string } {
  const lower = query.toLowerCase();
  const personalMarkers = [
    'i prefer',
    'my ',
    'our ',
    'we use',
    'remember ',
    'should i use',
    'do i prefer',
    'last week',
    'my team',
    'my stack',
  ];
  for (const marker of personalMarkers) {
    if (lower.includes(marker)) {
      return {
        cacheable: false,
        reason: `Contains user-specific context ("${marker.trim()}") — bypassed global semantic cache to prevent cross-user leakage.`,
      };
    }
  }
  return { cacheable: true, reason: 'Stateless technical query eligible for global semantic cache.' };
}

export interface CacheLookupResult {
  hit: boolean;
  entry: SemanticCacheEntry | null;
  bestScore: number;
  bestCandidateQuery: string | null;
  bypassed: boolean;
  bypassReason?: string;
}

export function lookupSemanticCache(
  query: string,
  userId: string,
  threshold: number
): CacheLookupResult {
  const policy = isQueryGloballyCacheable(query);
  const now = Date.now();
  const entries = loadSemanticCache().filter((e) => now - e.createdAt < e.ttlMs);
  const qVec = embedText(query);

  // Filter by scope: global entries only if globally cacheable, plus user-scoped entries for this user
  const eligible = entries.filter((e) =>
    policy.cacheable ? e.scope === 'global' || e.scope === userId : e.scope === userId
  );

  let best: SemanticCacheEntry | null = null;
  let bestScore = 0;

  for (const entry of eligible) {
    const score = cosineSimilarity(qVec, entry.vector);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (best && bestScore >= threshold) {
    const updated = entries.map((e) => (e.id === best!.id ? { ...e, hits: e.hits + 1 } : e));
    saveSemanticCache(updated);
    return {
      hit: true,
      entry: best,
      bestScore,
      bestCandidateQuery: best.query,
      bypassed: false,
    };
  }

  return {
    hit: false,
    entry: null,
    bestScore,
    bestCandidateQuery: best ? best.query : null,
    bypassed: !policy.cacheable,
    bypassReason: policy.cacheable ? undefined : policy.reason,
  };
}

export function writeSemanticCache(
  query: string,
  response: string,
  scope: 'global' | string
): SemanticCacheEntry {
  const entries = loadSemanticCache();
  const entry: SemanticCacheEntry = {
    id: `cache-${Date.now().toString(36)}`,
    scope,
    query,
    response,
    vector: embedText(query),
    hits: 0,
    createdAt: Date.now(),
    ttlMs: DEFAULT_TTL_MS,
  };
  saveSemanticCache([entry, ...entries.slice(0, 19)]);
  return entry;
}
