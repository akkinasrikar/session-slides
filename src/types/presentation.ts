export interface MermaidSpec {
  id: string;
  definition: string;
  caption?: string;
}

export interface SlideDefinition {
  id: string;
  slug: string;
  number: number;
  section: string;
  sectionIndex: number;
  title: string;
  subtitle?: string;
  layout?: 'hero' | 'standard' | 'split' | 'diagram' | 'demo' | 'qa';
  speakerNotes: string;
  render: (container: HTMLElement) => void | (() => void);
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  meta?: {
    cacheHit?: boolean;
    cacheScore?: number;
    latencyMs?: number;
    retrievedMemories?: Array<{
      id: string;
      text: string;
      type: MemoryKind;
      score: number;
    }>;
    extractedMemory?: string;
    pathTaken?: string[];
  };
}

export type MemoryKind = 'semantic' | 'episodic' | 'preference';

export interface LongTermMemoryEntry {
  id: string;
  userId: string;
  kind: MemoryKind;
  content: string;
  tags: string[];
  vector: number[];
  createdAt: number;
  accessCount: number;
}

export interface SemanticCacheEntry {
  id: string;
  scope: 'global' | string; // 'global' for stateless docs/FAQ, or userId for isolated cache
  query: string;
  response: string;
  vector: number[];
  hits: number;
  createdAt: number;
  ttlMs: number;
}

export interface GraphExecutionStep {
  node:
    | 'START'
    | 'check_cache'
    | 'return_cached'
    | 'retrieve_memory'
    | 'generate_response'
    | 'extract_memory'
    | 'update_cache'
    | 'END';
  status: 'pending' | 'active' | 'completed' | 'skipped';
  detail: string;
  durationMs: number;
}

export interface AgentThreadState {
  threadId: string;
  userId: string;
  messages: ChatMessage[];
  checkpointStep: number;
  lastCacheHit: boolean;
  lastSimilarityScore: number | null;
  retrievedMemoryIds: string[];
}
