import type { LongTermMemoryEntry, MemoryKind } from '../types/presentation.ts';
import { cosineSimilarity, embedText } from './vectorEngine.ts';

const LTM_STORAGE_KEY = 'session_slides_ltm_v1';

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  badgeColor: string;
}

export const DEMO_USERS: UserProfile[] = [
  { id: 'alice', name: 'Alice Chen', role: 'Staff Backend Engineer', badgeColor: '#38bdf8' },
  { id: 'bob', name: 'Bob Rivera', role: 'Principal Frontend Engineer', badgeColor: '#a78bfa' },
];

function createSeedMemories(): LongTermMemoryEntry[] {
  const seeds: Array<Omit<LongTermMemoryEntry, 'vector'>> = [
    {
      id: 'mem-alice-1',
      userId: 'alice',
      kind: 'preference',
      content: 'Prefers Rust (Axum + Tokio) for high-throughput backend microservices.',
      tags: ['rust', 'backend', 'preference'],
      createdAt: Date.now() - 86400000 * 4,
      accessCount: 3,
    },
    {
      id: 'mem-alice-2',
      userId: 'alice',
      kind: 'semantic',
      content: 'Production stack uses PostgreSQL 16 with PgBouncer transaction pooling.',
      tags: ['postgres', 'database', 'infra'],
      createdAt: Date.now() - 86400000 * 2,
      accessCount: 2,
    },
    {
      id: 'mem-alice-3',
      userId: 'alice',
      kind: 'episodic',
      content: 'Last week resolved a Redis rate-limiter connection leak during traffic spike.',
      tags: ['redis', 'incident', 'episodic'],
      createdAt: Date.now() - 86400000,
      accessCount: 1,
    },
    {
      id: 'mem-bob-1',
      userId: 'bob',
      kind: 'preference',
      content: 'Prefers strict TypeScript, React 19, and Vitest for frontend applications.',
      tags: ['typescript', 'react', 'frontend'],
      createdAt: Date.now() - 86400000 * 3,
      accessCount: 4,
    },
    {
      id: 'mem-bob-2',
      userId: 'bob',
      kind: 'semantic',
      content: 'Customer support dashboard uses SSE streaming with optimistic UI updates.',
      tags: ['frontend', 'support', 'architecture'],
      createdAt: Date.now() - 86400000,
      accessCount: 1,
    },
  ];

  return seeds.map((s) => ({
    ...s,
    vector: embedText(`${s.content} ${s.tags.join(' ')}`),
  }));
}

export function loadLongTermMemories(): LongTermMemoryEntry[] {
  try {
    const raw = localStorage.getItem(LTM_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedMemories();
      localStorage.setItem(LTM_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as LongTermMemoryEntry[];
  } catch {
    return createSeedMemories();
  }
}

export function saveLongTermMemories(memories: LongTermMemoryEntry[]): void {
  try {
    localStorage.setItem(LTM_STORAGE_KEY, JSON.stringify(memories));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}

export function resetLongTermMemories(): LongTermMemoryEntry[] {
  const seeded = createSeedMemories();
  saveLongTermMemories(seeded);
  return seeded;
}

export function retrieveUserMemories(
  userId: string,
  query: string,
  topK = 3,
  minScore = 0.15
): Array<{ entry: LongTermMemoryEntry; score: number }> {
  const all = loadLongTermMemories();
  // Strict user isolation: pre-filter namespace BEFORE vector similarity scoring
  const userScoped = all.filter((m) => m.userId === userId);
  const qVec = embedText(query);

  const scored = userScoped
    .map((entry) => ({
      entry,
      score: cosineSimilarity(qVec, entry.vector),
    }))
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  if (scored.length > 0) {
    const ids = new Set(scored.map((s) => s.entry.id));
    const updated = all.map((m) => (ids.has(m.id) ? { ...m, accessCount: m.accessCount + 1 } : m));
    saveLongTermMemories(updated);
  }

  return scored;
}

export function addLongTermMemory(
  userId: string,
  content: string,
  kind: MemoryKind,
  tags: string[]
): LongTermMemoryEntry {
  const all = loadLongTermMemories();
  const entry: LongTermMemoryEntry = {
    id: `mem-${userId}-${Date.now().toString(36)}`,
    userId,
    kind,
    content,
    tags,
    vector: embedText(`${content} ${tags.join(' ')}`),
    createdAt: Date.now(),
    accessCount: 0,
  };
  const updated = [entry, ...all];
  saveLongTermMemories(updated);
  return entry;
}

export function deleteLongTermMemory(id: string): LongTermMemoryEntry[] {
  const all = loadLongTermMemories().filter((m) => m.id !== id);
  saveLongTermMemories(all);
  return all;
}

export function extractMemoryCandidate(
  query: string
): { content: string; kind: MemoryKind; tags: string[] } | null {
  const q = query.trim();
  const lower = q.toLowerCase();

  // Explicit memory instructions or declarative engineering preferences
  if (
    lower.startsWith('remember ') ||
    lower.includes('i prefer ') ||
    lower.includes('we use ') ||
    lower.includes('my team uses ') ||
    lower.includes('our stack uses ') ||
    lower.includes('switch to ') ||
    lower.includes('resolved ') ||
    lower.includes('fixed ')
  ) {
    const cleaned = q.replace(/^remember(\s+that)?\s+/i, '').trim();
    const kind: MemoryKind =
      lower.includes('prefer') || lower.includes('favorite')
        ? 'preference'
        : lower.includes('resolved') || lower.includes('fixed') || lower.includes('incident')
          ? 'episodic'
          : 'semantic';

    const tags = ['extracted'];
    for (const kw of ['rust', 'go', 'typescript', 'python', 'postgres', 'redis', 'docker', 'vitest', 'react']) {
      if (lower.includes(kw)) tags.push(kw);
    }

    return {
      content: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
      kind,
      tags,
    };
  }
  return null;
}
