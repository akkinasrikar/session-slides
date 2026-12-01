// Deterministic local semantic embedding & cosine similarity engine
// [SIMULATED LOCAL VECTOR ENGINE — ZERO EXTERNAL API CALLS]

const VECTOR_DIM = 64;

// Concept buckets map semantically related engineering terms to shared dimensions
// so paraphrased queries achieve realistic high cosine similarity locally.
const CONCEPT_CLUSTERS: Record<string, number[]> = {
  // Language & coding preferences
  language: [0, 1],
  programming: [0, 1],
  prefer: [2, 3],
  preferred: [2, 3],
  favorite: [2, 3],
  stack: [0, 2],
  rust: [4, 5],
  axum: [4, 5],
  tokio: [4, 5],
  typescript: [6, 7],
  react: [6, 7],
  frontend: [6, 7],
  backend: [8, 9],
  microservice: [8, 9],
  service: [8, 9],
  api: [8, 9],
  cli: [10, 11],
  go: [10, 11],
  golang: [10, 11],

  // Databases & infra
  database: [12, 13],
  postgres: [12, 13],
  postgresql: [12, 13],
  sql: [12, 13],
  pooling: [14, 15],
  pool: [14, 15],
  connection: [14, 15],
  serverless: [16, 17],
  lambda: [16, 17],
  pgbouncer: [14, 16],
  redis: [18, 19],
  rate: [18, 19],
  limit: [18, 19],

  // AI / Vector / Memory / Cache / LangGraph
  cosine: [20, 21],
  similarity: [20, 21],
  vector: [20, 22],
  embedding: [20, 22],
  embeddings: [20, 22],
  search: [21, 22],
  semantic: [22, 23],
  cache: [23, 24],
  caching: [23, 24],
  latency: [24, 25],
  cost: [24, 25],
  memory: [26, 27],
  remember: [26, 27],
  episodic: [26, 28],
  longterm: [26, 27],
  langgraph: [29, 30],
  checkpointer: [29, 31],
  checkpoint: [29, 31],
  store: [30, 31],
  state: [29, 30],
  difference: [32, 33],
  compare: [32, 33],
  versus: [32, 33],
  vs: [32, 33],

  // Support / billing / engineering ops
  invoice: [34, 35],
  bill: [34, 35],
  billing: [34, 35],
  void: [36, 37],
  cancel: [36, 37],
  refund: [36, 37],
  customer: [34, 38],
  ticket: [38, 39],
  bug: [40, 41],
  incident: [40, 41],
  outage: [40, 41],
  deploy: [42, 43],
  deployment: [42, 43],
  docker: [42, 43],
  kubernetes: [42, 43],
  test: [44, 45],
  testing: [44, 45],
  vitest: [44, 45],
  pytest: [44, 45],
  auth: [46, 47],
  mfa: [46, 47],
  enable: [48],
  disable: [49],
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'to', 'of',
  'in', 'on', 'at', 'for', 'with', 'by', 'from', 'as', 'it', 'its', 'this',
  'that', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'do', 'does', 'did',
  'how', 'what', 'which', 'who', 'when', 'where', 'why', 'can', 'could',
  'should', 'would', 'please', 'tell', 'explain', 'give', 'using', 'use',
]);

function normalizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/long-term/g, 'longterm')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function hashToken(token: string): number {
  let h = 2166136261;
  for (let i = 0; i < token.length; i++) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function embedText(text: string): number[] {
  const vec = new Array<number>(VECTOR_DIM).fill(0);
  const tokens = normalizeText(text);

  if (tokens.length === 0) {
    vec[0] = 1;
    return vec;
  }

  for (const tok of tokens) {
    const mapped = CONCEPT_CLUSTERS[tok];
    if (mapped) {
      for (const dim of mapped) {
        vec[dim] += 2.2;
      }
    } else {
      // Character trigram + token projection into upper dimensions (50..63)
      const h1 = 50 + (hashToken(tok) % 14);
      const h2 = 50 + (hashToken(tok + '_2') % 14);
      vec[h1] += 1.0;
      vec[h2] += 0.6;
    }

    // Subtle character-level projection for morphological overlap (e.g. cache/cached)
    if (tok.length >= 4) {
      const stem = tok.slice(0, 4);
      const stemDim = 50 + (hashToken(stem) % 14);
      vec[stemDim] += 0.5;
    }
  }

  return normalizeVector(vec);
}

export function normalizeVector(vec: number[]): number[] {
  let norm = 0;
  for (let i = 0; i < vec.length; i++) {
    norm += vec[i] * vec[i];
  }
  const mag = Math.sqrt(norm) || 1;
  return vec.map((v) => Number((v / mag).toFixed(5)));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return Math.max(0, Math.min(1, dot / (Math.sqrt(normA) * Math.sqrt(normB))));
}

export function formatVectorPreview(vec: number[], count = 6): string {
  const slice = vec.slice(0, count).map((n) => n.toFixed(3));
  return `[${slice.join(', ')}, ... (${vec.length}d)]`;
}
