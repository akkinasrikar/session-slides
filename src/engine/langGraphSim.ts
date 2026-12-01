import type {
  AgentThreadState,
  ChatMessage,
  GraphExecutionStep,
} from '../types/presentation.ts';
import {
  addLongTermMemory,
  extractMemoryCandidate,
  retrieveUserMemories,
} from './memoryStore.ts';
import {
  isQueryGloballyCacheable,
  lookupSemanticCache,
  writeSemanticCache,
} from './semanticCache.ts';

export interface SimulationCallbacks {
  onStepUpdate: (steps: GraphExecutionStep[], stateSnapshot: AgentThreadState) => void;
}

function buildSimulatedResponse(
  query: string,
  userId: string,
  shortTermMessages: ChatMessage[],
  retrievedMemories: Array<{ content: string; kind: string; score: number }>,
  extractedMemory: string | null
): string {
  const lower = query.toLowerCase();

  if (extractedMemory) {
    return `[Simulated Assistant] Got it — I've extracted and saved that to your isolated long-term memory (${userId} namespace): "${extractedMemory}". Future sessions will automatically retrieve this context when relevant.`;
  }

  if (
    lower.includes('language') ||
    lower.includes('microservice') ||
    lower.includes('stack') ||
    lower.includes('backend') ||
    lower.includes('frontend') ||
    lower.includes('prefer')
  ) {
    if (retrievedMemories.length > 0) {
      const top = retrievedMemories[0];
      return `[Simulated Assistant] Based on your persistent long-term memory (${(top.score * 100).toFixed(0)}% match): "${top.content}". I recommend scaffolding the service using that stack so it aligns with your team's existing patterns.`;
    }
  }

  if (lower.includes('redis') || lower.includes('incident') || lower.includes('last week')) {
    const episodic = retrievedMemories.find((m) => m.kind === 'episodic') ?? retrievedMemories[0];
    if (episodic) {
      return `[Simulated Assistant] From your episodic memory: "${episodic.content}". Consider adding connection pool metrics and circuit-breaker alerts to prevent regression.`;
    }
  }

  if (lower.includes('earlier') || lower.includes('previous') || lower.includes('what did i just')) {
    const prevUserMsgs = shortTermMessages.filter((m) => m.role === 'user');
    if (prevUserMsgs.length > 1) {
      const prior = prevUserMsgs[prevUserMsgs.length - 2];
      return `[Simulated Assistant] Checking short-term thread checkpoint (step ${shortTermMessages.length}): your previous message in this session was "${prior.content}".`;
    }
    return `[Simulated Assistant] This is a fresh thread (short-term buffer has only 1 message), though your long-term memories across sessions remain intact.`;
  }

  if (lower.includes('mfa') && lower.includes('disable')) {
    return `[Simulated Assistant] Warning: Disabling MFA requires admin step-up authentication via POST /v1/auth/mfa/disable. Note how semantic caches must guard against negation collisions ("enable MFA" vs "disable MFA" often share >0.92 cosine similarity!).`;
  }

  const memContext =
    retrievedMemories.length > 0
      ? ` Relevant user context retrieved: "${retrievedMemories[0].content}".`
      : ' No user-specific memories matched above threshold.';

  return `[Simulated Assistant] Processed via full LangGraph pipeline (LLM fallback).${memContext} Short-term thread holds ${shortTermMessages.length} checkpointed message(s). Response synthesized for "${query}".`;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function runLangGraphTurn(
  query: string,
  state: AgentThreadState,
  cacheThreshold: number,
  callbacks: SimulationCallbacks
): Promise<{ nextState: AgentThreadState; assistantMessage: ChatMessage; steps: GraphExecutionStep[] }> {
  const startTime = performance.now();

  const userMsg: ChatMessage = {
    id: `msg-u-${Date.now().toString(36)}`,
    role: 'user',
    content: query,
    timestamp: Date.now(),
  };

  const workingState: AgentThreadState = {
    ...state,
    messages: [...state.messages, userMsg],
    checkpointStep: state.checkpointStep + 1,
  };

  const steps: GraphExecutionStep[] = [
    { node: 'START', status: 'completed', detail: `Thread ${state.threadId} • User: ${state.userId}`, durationMs: 1 },
    { node: 'check_cache', status: 'active', detail: 'Embedding query & checking semantic cache...', durationMs: 0 },
    { node: 'return_cached', status: 'pending', detail: 'Fast-path cached response', durationMs: 0 },
    { node: 'retrieve_memory', status: 'pending', detail: 'Querying user-isolated long-term store', durationMs: 0 },
    { node: 'generate_response', status: 'pending', detail: 'Simulated LLM synthesis', durationMs: 0 },
    { node: 'extract_memory', status: 'pending', detail: 'Extract durable facts/preferences', durationMs: 0 },
    { node: 'update_cache', status: 'pending', detail: 'Write eligible response to cache', durationMs: 0 },
    { node: 'END', status: 'pending', detail: 'Checkpoint committed', durationMs: 0 },
  ];

  const emit = () => callbacks.onStepUpdate(steps.map((s) => ({ ...s })), { ...workingState });
  emit();
  await sleep(160);

  // Node 1: check_cache
  const cacheResult = lookupSemanticCache(query, state.userId, cacheThreshold);
  steps[1].status = 'completed';
  steps[1].durationMs = 8;
  steps[1].detail = cacheResult.bypassed
    ? cacheResult.bypassReason ?? 'Bypassed global cache'
    : `Best cosine: ${(cacheResult.bestScore * 100).toFixed(1)}% (threshold ${(cacheThreshold * 100).toFixed(0)}%)`;

  if (cacheResult.hit && cacheResult.entry) {
    workingState.lastCacheHit = true;
    workingState.lastSimilarityScore = cacheResult.bestScore;
    workingState.retrievedMemoryIds = [];

    steps[2].status = 'active';
    emit();
    await sleep(140);

    steps[2].status = 'completed';
    steps[2].durationMs = 4;
    steps[2].detail = `HIT against "${cacheResult.entry.query}"`;

    steps[3].status = 'skipped';
    steps[4].status = 'skipped';
    steps[5].status = 'skipped';
    steps[6].status = 'skipped';
    steps[7].status = 'completed';
    steps[7].durationMs = 1;
    steps[7].detail = `Checkpoint #${workingState.checkpointStep + 1} saved`;

    const assistantMessage: ChatMessage = {
      id: `msg-a-${Date.now().toString(36)}`,
      role: 'assistant',
      content: `[Cache Hit • ${(cacheResult.bestScore * 100).toFixed(1)}% similarity] ${cacheResult.entry.response}`,
      timestamp: Date.now(),
      meta: {
        cacheHit: true,
        cacheScore: cacheResult.bestScore,
        latencyMs: 14,
        pathTaken: ['START', 'check_cache', 'return_cached', 'END'],
      },
    };

    workingState.messages = [...workingState.messages, assistantMessage];
    workingState.checkpointStep += 1;
    emit();

    return {
      nextState: workingState,
      assistantMessage,
      steps: steps.map((s) => ({ ...s })),
    };
  }

  // Cache miss path
  workingState.lastCacheHit = false;
  workingState.lastSimilarityScore = cacheResult.bestScore;
  steps[2].status = 'skipped';

  // Node 2: retrieve_memory
  steps[3].status = 'active';
  emit();
  await sleep(210);

  const retrieved = retrieveUserMemories(state.userId, query, 3, 0.18);
  workingState.retrievedMemoryIds = retrieved.map((r) => r.entry.id);
  steps[3].status = 'completed';
  steps[3].durationMs = 24;
  steps[3].detail =
    retrieved.length > 0
      ? `Retrieved ${retrieved.length} memory item(s) for ${state.userId}`
      : `0 memories matched in ${state.userId} namespace`;

  // Node 3: generate_response (Simulated LLM)
  steps[4].status = 'active';
  emit();
  await sleep(340);

  const candidate = extractMemoryCandidate(query);
  const responseText = buildSimulatedResponse(
    query,
    state.userId,
    workingState.messages,
    retrieved.map((r) => ({
      content: r.entry.content,
      kind: r.entry.kind,
      score: r.score,
    })),
    candidate ? candidate.content : null
  );

  steps[4].status = 'completed';
  steps[4].durationMs = 680;
  steps[4].detail = 'Synthesized with short-term + long-term context';

  // Node 4: extract_memory
  steps[5].status = 'active';
  emit();
  await sleep(160);

  let savedMemoryText: string | undefined;
  if (candidate) {
    const saved = addLongTermMemory(state.userId, candidate.content, candidate.kind, candidate.tags);
    savedMemoryText = saved.content;
    steps[5].status = 'completed';
    steps[5].durationMs = 18;
    steps[5].detail = `Persisted ${candidate.kind} memory to localStorage`;
  } else {
    steps[5].status = 'completed';
    steps[5].durationMs = 6;
    steps[5].detail = 'No new durable memory extracted';
  }

  // Node 5: update_cache
  steps[6].status = 'active';
  emit();
  await sleep(150);

  const cachePolicy = isQueryGloballyCacheable(query);
  if (cachePolicy.cacheable && !candidate) {
    writeSemanticCache(query, responseText, 'global');
    steps[6].status = 'completed';
    steps[6].durationMs = 12;
    steps[6].detail = 'Cached response in global semantic cache';
  } else {
    steps[6].status = 'skipped';
    steps[6].detail = 'Skipped caching (user-specific / state-mutating query)';
  }

  // END
  steps[7].status = 'completed';
  steps[7].durationMs = 2;
  steps[7].detail = `Checkpoint #${workingState.checkpointStep + 1} committed`;

  const simulatedTotalMs = 740 + Math.round((performance.now() - startTime) % 120);
  const assistantMessage: ChatMessage = {
    id: `msg-a-${Date.now().toString(36)}`,
    role: 'assistant',
    content: responseText,
    timestamp: Date.now(),
    meta: {
      cacheHit: false,
      cacheScore: cacheResult.bestScore,
      latencyMs: simulatedTotalMs,
      retrievedMemories: retrieved.map((r) => ({
        id: r.entry.id,
        text: r.entry.content,
        type: r.entry.kind,
        score: r.score,
      })),
      extractedMemory: savedMemoryText,
      pathTaken: ['START', 'check_cache', 'retrieve_memory', 'generate_response', 'extract_memory', 'END'],
    },
  };

  workingState.messages = [...workingState.messages, assistantMessage];
  workingState.checkpointStep += 1;
  emit();

  return {
    nextState: workingState,
    assistantMessage,
    steps: steps.map((s) => ({ ...s })),
  };
}
