import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from '../components/iconHelper.ts';
import { renderMermaidDiagram } from '../components/mermaidRenderer.ts';
import { mountInteractiveDemo } from '../components/interactiveDemo.ts';

export function createSimplifiedSlides(
  onNavigateSlug: (slug: string) => void,
  onSwitchToTechnical: () => void
): SlideDefinition[] {
  return [
    {
      id: 'simple-1',
      slug: 'title',
      number: 1,
      section: 'The Problem',
      sectionIndex: 1,
      title: 'Smart AI Apps Made Simple: Memory, Caching & LangGraph',
      subtitle: 'How to make AI remember who you are, answer faster, and follow a reliable plan — explained without heavy jargon.',
      layout: 'hero',
      speakerNotes: `Welcome! This is the Simplified Mode of our deck — designed to build clear mental models before diving into deep database schemas or vector math.
We will cover 3 big ideas using everyday software examples:
1. Agent Memory (remembering you across chats)
2. Semantic Caching (reusing answers for similar questions)
3. LangGraph (giving the AI a step-by-step flowchart).`,
      render: (container) => {
        container.innerHTML = `
          <div class="hero-slide">
            <div class="hero-badge" style="border-color: rgba(52, 211, 153, 0.4); background: rgba(52, 211, 153, 0.12); color: var(--accent-emerald);">
              ${iconSvgString('sparkles', 14)}
              <span>Simplified Edition • Beginner-Friendly Guide</span>
            </div>
            <h1 class="hero-title">Smart AI Apps Made Simple</h1>
            <p class="hero-subtitle">How to build AI assistants that <strong>remember</strong> your preferences, <strong>reuse</strong> work to stay fast, and <strong>follow a clear plan</strong>.</p>

            <div class="hero-pillars">
              <div class="card card-accent-violet">
                <div class="card-header">
                  <div class="card-icon violet">${iconSvgString('brain', 18)}</div>
                  <h3 class="card-title">1. Agent Memory</h3>
                </div>
                <p>Like a teammate with a notebook — remembers your favorite tools and past fixes across sessions.</p>
              </div>
              <div class="card card-accent-emerald">
                <div class="card-header">
                  <div class="card-icon emerald">${iconSvgString('zap', 18)}</div>
                  <h3 class="card-title">2. Semantic Cache</h3>
                </div>
                <p>Like an instant FAQ shortcut — spots when a question means the same thing and answers in 15ms.</p>
              </div>
              <div class="card card-accent-cyan">
                <div class="card-header">
                  <div class="card-icon">${iconSvgString('workflow', 18)}</div>
                  <h3 class="card-title">3. LangGraph</h3>
                </div>
                <p>Like a reliable flowchart — tells the AI which step to run next and lets it retry if something fails.</p>
              </div>
            </div>

            <div class="hero-actions">
              <button class="btn-primary" id="simple-start-btn">
                <span>Start Simple Walkthrough</span>
                ${iconSvgString('arrowRight', 16)}
              </button>
              <button class="btn-secondary" id="simple-demo-btn">
                ${iconSvgString('play', 15)}
                <span>Try Live Playground (D)</span>
              </button>
            </div>
          </div>
        `;
        container.querySelector('#simple-start-btn')?.addEventListener('click', () => onNavigateSlug('goldfish-problem'));
        container.querySelector('#simple-demo-btn')?.addEventListener('click', () => onNavigateSlug('live-demo'));
      },
    },
    {
      id: 'simple-2',
      slug: 'goldfish-problem',
      number: 2,
      section: 'The Problem',
      sectionIndex: 1,
      title: 'Why Plain AI Feels Forgetful & Slow',
      subtitle: 'Out of the box, an AI model starts every new conversation with a completely blank slate.',
      layout: 'standard',
      speakerNotes: `Think about talking to a brand-new contractor every single morning who has zero notes from yesterday.
Even if you told the AI on Monday that you code in TypeScript, on Tuesday it forgets and gives you Python examples.
And if 100 customers ask the same billing question worded slightly differently, the AI re-reads and re-thinks from scratch 100 times.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-rose">
              <div class="card-header">
                <div class="card-icon rose">${iconSvgString('alert', 18)}</div>
                <h3 class="card-title">Problem 1: "Blank Slate" Every Session</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">
                <strong>Monday:</strong> "I write backend code in Rust." → <em>AI helps in Rust.</em>
              </div>
              <div class="mem-item">
                <strong>Tuesday (New Chat):</strong> "Write me a health-check API." → <em>AI replies in Python! It forgot everything.</em>
              </div>
            </div>

            <div class="card card-accent-amber">
              <div class="card-header">
                <div class="card-icon amber">${iconSvgString('clock', 18)}</div>
                <h3 class="card-title">Problem 2: Paying to Answer the Same Question</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">
                <strong>User A:</strong> "How do I cancel an unpaid invoice?" → <em>1.2s, costs AI tokens.</em>
              </div>
              <div class="mem-item">
                <strong>User B:</strong> "Steps to void a customer bill?" → <em>1.2s again, pays tokens again!</em>
              </div>
            </div>
          </div>

          <div class="callout">
            ${iconSvgString('sparkles', 18)}
            <div>
              <strong>Big Takeaway:</strong> LLMs are stateless calculators — they process whatever text you hand them right now, then forget it the moment the reply finishes.
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-3',
      slug: 'three-superpowers',
      number: 3,
      section: 'The Problem',
      sectionIndex: 1,
      title: 'The 3 Upgrades That Fix This',
      subtitle: 'Each piece solves one specific job — and keeping them separate keeps your system clean.',
      layout: 'diagram',
      speakerNotes: `Here is the easiest way to remember what each tool does:
- Semantic Cache = Speed & Cost Saver ("Have we already answered a question with this exact meaning?")
- Agent Memory = Personalization ("What do we know about THIS user?")
- LangGraph = Traffic Controller ("What step should happen first, second, and third?")`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-3">
            <div class="card card-accent-emerald">
              <span class="tag emerald">1. Speed Layer</span>
              <h3 class="card-title" style="margin-top:8px;">Semantic Cache</h3>
              <p style="margin-top:6px;">Checks if someone already asked a similar public question. If yes, returns the saved answer instantly.</p>
            </div>
            <div class="card card-accent-violet">
              <span class="tag violet">2. Personalization Layer</span>
              <h3 class="card-title" style="margin-top:8px;">Agent Memory</h3>
              <p style="margin-top:6px;">Looks up private notes about <strong>this specific user</strong> (coding stack, past bugs, team tools).</p>
            </div>
            <div class="card card-accent-cyan">
              <span class="tag cyan">3. Flowchart Layer</span>
              <h3 class="card-title" style="margin-top:8px;">LangGraph</h3>
              <p style="margin-top:6px;">Runs the step-by-step workflow and keeps track of where we are in the conversation.</p>
            </div>
          </div>
          <div id="mermaid-simple-3"></div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-simple-3');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart LR
              Q["User Question"] --> LG["LangGraph Flowchart"]
              LG -->|"Common Question?"| C["Semantic Cache (Instant!)"]
              LG -->|"Needs Personal Help?"| M["Load User Memory"]
              M --> AI["AI Generates Tailored Answer"]
              style C fill:#0e2923,stroke:#34d399,color:#d1fae5
              style M fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style LG fill:#11223a,stroke:#38bdf8,color:#e0f2fe`,
            'How the 3 layers split the work'
          );
        }
      },
    },
    {
      id: 'simple-4',
      slug: 'agent-memory-simple',
      number: 4,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'What Is Agent Memory?',
      subtitle: 'Think of it as a private notebook the AI keeps for each user — and updates as you work together.',
      layout: 'standard',
      speakerNotes: `When you work with a great senior engineer, you don't have to remind them every week which database or programming language your team uses. They remember!
Agent Memory gives an AI assistant that same ability by saving small, useful facts into a database locked to your user ID.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('book', 18)}</div>
                <h3 class="card-title">Two Kinds of Useful Notes</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Facts &amp; Preferences ("What you like"):</strong><br/><em>"Alice codes in Rust and uses PostgreSQL."</em></li>
                <li><strong>Past Experiences ("What happened"):</strong><br/><em>"Last Tuesday we fixed a Redis timeout bug together."</em></li>
              </ul>
            </div>

            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('lock', 18)}</div>
                <h3 class="card-title">Strictly Private Per User</h3>
              </div>
              <ul class="clean-list">
                <li>Alice's notebook is stored under <code>user: alice</code>.</li>
                <li>Bob's notebook is stored under <code>user: bob</code>.</li>
                <li><strong>Privacy rule:</strong> The AI only searches <em>your</em> notes when answering <em>your</em> question — Alice never sees Bob's preferences.</li>
              </ul>
            </div>
          </div>

          <div class="callout emerald">
            ${iconSvgString('check', 18)}
            <div>
              <strong>Real Example:</strong> Tell our coding assistant once: <em>"I prefer Go for CLI tools."</em> Close the browser, open a brand-new chat tomorrow, and it still remembers!
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-5',
      slug: 'short-vs-long-simple',
      number: 5,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'Short-Term vs Long-Term Memory',
      subtitle: 'A simple analogy: your desk scratchpad for today’s chat vs your filing cabinet for next month.',
      layout: 'standard',
      speakerNotes: `Newcomers often ask: "Isn't chat history already memory?"
Chat history is Short-Term Memory — like a scratchpad for the current conversation. Once you click "New Chat", the scratchpad is cleared.
Long-Term Memory is like a saved notebook in a database that survives across "New Chat" clicks, browser refreshes, and weeks of time.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-cyan">
              <div class="card-header">
                <div class="card-icon">${iconSvgString('clock', 18)}</div>
                <h3 class="card-title">Short-Term Memory = Scratchpad</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Lives for:</strong> Only the current chat window.</li>
                <li><strong>Remembers:</strong> What you asked 2 minutes ago in this thread.</li>
                <li><strong>Example:</strong> You say <em>"Make that function async"</em> and it knows what "that function" means.</li>
                <li><strong>Clears when:</strong> You click <strong>New Chat</strong>.</li>
              </ul>
            </div>

            <div class="card card-accent-violet">
              <div class="card-header">
                <div class="card-icon violet">${iconSvgString('database', 18)}</div>
                <h3 class="card-title">Long-Term Memory = Saved Notebook</h3>
              </div>
              <ul class="clean-list">
                <li><strong>Lives for:</strong> Days, months, across all future chats.</li>
                <li><strong>Remembers:</strong> Your tech stack, preferences, and past incidents.</li>
                <li><strong>Example:</strong> You start a fresh chat next week and it still knows you use TypeScript + React.</li>
                <li><strong>Stored in:</strong> A persistent database keyed by your User ID.</li>
              </ul>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-6',
      slug: 'how-memory-works-simple',
      number: 6,
      section: 'Agent Memory',
      sectionIndex: 2,
      title: 'How the AI Saves & Finds the Right Memories',
      subtitle: 'Why we don’t dump 1,000 old messages into every prompt — we search by meaning instead.',
      layout: 'diagram',
      speakerNotes: `If you pasted every message a user ever wrote into every prompt, the AI would become super slow and confused.
Instead, we do 4 simple things:
1. Extract only important facts (skip "Thanks!" or "Okay").
2. Turn each note into a "meaning fingerprint" (an embedding).
3. Save it privately under that user's ID.
4. When a new question arrives, pull back only the top 2–3 relevant notes!`,
      render: (container) => {
        container.innerHTML = `
          <div id="mermaid-simple-6"></div>
          <div class="grid-4">
            <div class="card">
              <span class="tag cyan">1. Filter</span>
              <p style="margin-top:6px;">Ignore small talk; keep durable facts like <em>"We use Postgres"</em>.</p>
            </div>
            <div class="card">
              <span class="tag violet">2. Fingerprint</span>
              <p style="margin-top:6px;">Convert text into numbers (an <strong>embedding</strong>) that capture its meaning.</p>
            </div>
            <div class="card">
              <span class="tag emerald">3. Save Privately</span>
              <p style="margin-top:6px;">Store it under <code>user_id</code>; update old notes if preferences change.</p>
            </div>
            <div class="card">
              <span class="tag amber">4. Smart Recall</span>
              <p style="margin-top:6px;">Fetch only the top 2–3 matching notes for the current question.</p>
            </div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-simple-6');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart LR
              A["User: 'Remember I prefer Go for CLIs'"] --> B["1. Keep Important Fact"]
              B --> C["2. Turn Into Meaning Numbers"]
              C --> D["3. Save Under User's Private Folder"]
              D -.->|"Next Week"| E["4. Pull Back Only Matching Notes"]
              style B fill:#11223a,stroke:#38bdf8,color:#e0f2fe
              style D fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style E fill:#0e2923,stroke:#34d399,color:#d1fae5`,
            'Save only what matters, and fetch only what helps right now'
          );
        }
      },
    },
    {
      id: 'simple-7',
      slug: 'semantic-cache-simple',
      number: 7,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'What Is Semantic Caching?',
      subtitle: 'A smart shortcut that recognizes when two differently worded questions mean the exact same thing.',
      layout: 'standard',
      speakerNotes: `Every developer knows normal caching (like Redis): if you ask for the exact same key, you get a fast cached result.
Problem with AI: humans never type the exact same sentence twice!
"How do I void an invoice?" and "How can I cancel an unpaid customer bill?" use completely different words, yet mean the same thing. Semantic caching compares their meaning fingerprints — and if they are close enough, reuses the answer!`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-rose">
              <div class="card-header">
                <span class="tag rose">Old Way: Exact Word Match</span>
                <h3 class="card-title">Traditional Cache Misses!</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">Saved key: <code>"How do I void an invoice?"</code></div>
              <div class="mem-item">New query: <code>"Cancel an unpaid customer bill"</code></div>
              <p style="margin-top:8px; color:var(--accent-rose);"><strong>Result:</strong> 0 words match → Cache MISS → Pays full AI cost again.</p>
            </div>

            <div class="card card-accent-emerald">
              <div class="card-header">
                <span class="tag emerald">Smart Way: Meaning Match</span>
                <h3 class="card-title">Semantic Cache Hits!</h3>
              </div>
              <div class="mem-item" style="margin-top:8px;">Saved meaning: <em>[void / cancel / invoice / bill]</em></div>
              <div class="mem-item">New meaning: <em>[cancel / unpaid / customer / bill]</em></div>
              <p style="margin-top:8px; color:var(--accent-emerald);"><strong>Result:</strong> 91% meaning match → Cache HIT → Instant reply!</p>
            </div>
          </div>

          <div class="callout">
            ${iconSvgString('search', 18)}
            <div>
              <strong>What’s an "Embedding" in one sentence?</strong> It’s a list of numbers representing a sentence’s <em>meaning</em> so a computer can measure how close two sentences are (0% = unrelated, 100% = identical meaning).
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-8',
      slug: 'cache-speed-simple',
      number: 8,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'Speed, Cost & One Important Safety Rule',
      subtitle: 'Semantic caching makes common questions 50x faster — as long as you never cache private answers globally.',
      layout: 'standard',
      speakerNotes: `Look at the speedup: ~15 milliseconds instead of ~1,200 milliseconds, and $0 in LLM inference fees.
Two important guardrails for newcomers:
1. Opposite words! "Enable MFA" and "Disable MFA" look 95% similar in vocabulary, so we keep similarity thresholds high and double-check keywords like enable vs disable.
2. Privacy! Never put a personalized answer ("Your preferred stack is Rust") into a shared global cache — only cache general/public questions like API docs or billing policies.`,
      render: (container) => {
        container.innerHTML = `
          <div class="metric-grid">
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-emerald);">~15 ms</div>
              <div class="metric-label">Semantic cache reply time</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-amber);">~1,200 ms</div>
              <div class="metric-label">Full AI model reply time</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-cyan);">\$0.00</div>
              <div class="metric-label">LLM token cost on a cache hit</div>
            </div>
            <div class="metric-box">
              <div class="metric-val" style="color:var(--accent-violet);">30–50%</div>
              <div class="metric-label">Common support/docs traffic saved</div>
            </div>
          </div>

          <div class="grid-2">
            <div class="card card-accent-amber">
              <h3 class="card-title">Watch Out: Opposite Meanings</h3>
              <p style="margin-top:6px;"><em>"How do I <strong>enable</strong> MFA?"</em> vs <em>"How do I <strong>disable</strong> MFA?"</em> look almost identical to embeddings. Always guard critical keywords or set a strict match threshold (e.g., ≥ 88%).</p>
            </div>
            <div class="card card-accent-rose">
              <h3 class="card-title">Safety Rule: Keep Personal Queries Out</h3>
              <p style="margin-top:6px;">Only cache general questions (like API docs). If someone asks <em>"What language do <strong>I</strong> prefer?"</em>, skip the shared cache so nobody sees another user's data.</p>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-9',
      slug: 'memory-vs-cache-simple',
      number: 9,
      section: 'Semantic Caching',
      sectionIndex: 3,
      title: 'Quick Check: Agent Memory vs Semantic Cache',
      subtitle: 'They both use vector search under the hood, which is why people mix them up — here is the simple difference.',
      layout: 'standard',
      speakerNotes: `This is the #1 takeaway people remember from this talk:
Memory is about WHO you are talking to (personalizes the AI answer).
Cache is about WHAT is being asked (skips asking the AI altogether if someone already solved it).`,
      render: (container) => {
        container.innerHTML = `
          <table class="tech-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Agent Memory</th>
                <th>Semantic Cache</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>What job does it do?</strong></td>
                <td><strong>Personalizes</strong> the answer using your saved facts</td>
                <td><strong>Skips calling the AI</strong> by reusing a previous answer</td>
              </tr>
              <tr>
                <td><strong>Who owns the data?</strong></td>
                <td>Private to <strong>one user</strong></td>
                <td>Usually shared across users for public FAQs</td>
              </tr>
              <tr>
                <td><strong>Example query</strong></td>
                <td><em>"Write a microservice for <strong>my</strong> stack"</em></td>
                <td><em>"How do I void a customer invoice?"</em></td>
              </tr>
              <tr>
                <td><strong>Calls the LLM?</strong></td>
                <td><strong>Yes</strong> — sends memories into the LLM prompt</td>
                <td><strong>No</strong> — returns the cached answer right away</td>
              </tr>
            </tbody>
          </table>
        `;
      },
    },
    {
      id: 'simple-10',
      slug: 'langgraph-simple',
      number: 10,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'What Is LangGraph?',
      subtitle: 'A simple way to wire your AI app as a flowchart with decision branches, loops, and automatic save points.',
      layout: 'split',
      speakerNotes: `Once you have a Semantic Cache, Agent Memory, and an LLM, who decides what runs when? That is LangGraph!
Instead of messy if/else spaghetti code, LangGraph lets you draw a clean workflow:
- Boxes (Nodes) do work: check cache, fetch memory, call LLM, save notes.
- Arrows (Edges) route between boxes: "If cache hit -> finish fast! If miss -> load memory and call LLM."
- Save Points (Checkpoints) snapshot progress after every step so nothing is lost.`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-split">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="card card-accent-cyan">
                <h3 class="card-title">3 Parts of a LangGraph Flowchart</h3>
                <ul class="clean-list">
                  <li><strong>Nodes (Boxes):</strong> Individual steps like <em>Check Cache</em>, <em>Load Memory</em>, or <em>Ask LLM</em>.</li>
                  <li><strong>Conditional Edges (Forks):</strong> Smart arrows that pick the next box based on what just happened.</li>
                  <li><strong>Checkpoints (Auto-Save):</strong> Saves the conversation state after every step so the app can pause, retry, or resume.</li>
                </ul>
              </div>
              <div class="callout">
                ${iconSvgString('workflow', 18)}
                <div>
                  <strong>Key Distinction:</strong> LangGraph is the <em>workflow runner</em> — your Memory and Cache are the <em>storage boxes</em> it talks to.
                </div>
              </div>
            </div>

            <div id="mermaid-simple-10"></div>
          </div>
        `;
        const el = container.querySelector<HTMLElement>('#mermaid-simple-10');
        if (el) {
          void renderMermaidDiagram(
            el,
            `flowchart TD
              S(["Question Arrives"]) --> C["Check Semantic Cache"]
              C -->|"Found Match!"| FAST["Return Instant Answer"]
              C -->|"No Match"| MEM["Load User's Memories"]
              MEM --> LLM["Ask AI Model"]
              LLM --> SAVE["Save Any New Facts"]
              FAST --> DONE(["Done (Auto-Saved)"])
              SAVE --> DONE
              style FAST fill:#0e2923,stroke:#34d399,color:#d1fae5
              style MEM fill:#1b1736,stroke:#a78bfa,color:#ede9fe
              style C fill:#11223a,stroke:#38bdf8,color:#e0f2fe`,
            'LangGraph turns agent logic into an easy-to-follow flowchart'
          );
        }
      },
    },
    {
      id: 'simple-11',
      slug: 'all-together-simple',
      number: 11,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'Putting It Together: A 10-Second Walkthrough',
      subtitle: 'Watch what happens to two different questions inside the same smart AI app.',
      layout: 'standard',
      speakerNotes: `Let's trace two real questions before we try the live interactive demo on the next slide:
- Question 1 (Public FAQ): "How can I cancel an unpaid customer bill?" -> Hits semantic cache -> skips LLM -> replies in 14ms!
- Question 2 (Personal Coding Help): "What language should I use for my new microservice?" -> Skips shared cache -> reads Alice's private memory ("Prefers Rust") -> LLM writes a tailored Rust answer!`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2">
            <div class="card card-accent-emerald">
              <div class="card-header">
                <span class="tag emerald">Fast Path • 14 ms</span>
                <h3 class="card-title">Scenario A: Common Support Question</h3>
              </div>
              <p style="margin-bottom:8px;"><em>"How can I cancel an unpaid customer bill?"</em></p>
              <ol class="clean-list">
                <li><strong>Check Cache:</strong> Looks 91% similar to <em>"void a customer invoice"</em>.</li>
                <li><strong>LangGraph Shortcut:</strong> Skips Memory and skips the LLM!</li>
                <li><strong>Result:</strong> Instant answer, zero LLM cost.</li>
              </ol>
            </div>

            <div class="card card-accent-violet">
              <div class="card-header">
                <span class="tag violet">Smart Path • Personalized</span>
                <h3 class="card-title">Scenario B: Personal Coding Question</h3>
              </div>
              <p style="margin-bottom:8px;"><em>"What language should I use for my new microservice?"</em></p>
              <ol class="clean-list">
                <li><strong>Check Cache:</strong> Sees <em>"my"</em> → skips shared cache for privacy.</li>
                <li><strong>Load Memory:</strong> Finds Alice's saved note: <em>"Prefers Rust + Axum"</em>.</li>
                <li><strong>Result:</strong> Tailored Rust recommendation + auto-saved thread!</li>
              </ol>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'simple-12',
      slug: 'live-demo',
      number: 12,
      section: 'LangGraph',
      sectionIndex: 4,
      title: 'Try It Yourself: Interactive AI Playground',
      subtitle: 'Follow the 3 easy steps below to watch Memory, Semantic Caching, and LangGraph work in real time.',
      layout: 'demo',
      speakerNotes: `Let's try this together! Guide newcomers through 3 clicks:
1. Click "Personalized Stack Query" as Alice -> see her Rust memory get loaded.
2. Switch User Scope to Bob Rivera and click the exact same button -> Bob gets TypeScript/React (privacy isolation!).
3. Click "Support Billing Paraphrase (Cache Hit)" -> watch the green flow skip the LLM in 14ms!`,
      render: (container) => {
        const guide = document.createElement('div');
        guide.className = 'callout';
        guide.style.padding = '10px 14px';
        guide.style.fontSize = '0.82rem';
        guide.innerHTML = `
          ${iconSvgString('sparkles', 16)}
          <div>
            <strong>Beginner Quick Guide:</strong>
            ① Click <strong>Personalized Stack Query</strong> as Alice →
            ② Switch User Scope to <strong>Bob</strong> &amp; click it again (notice privacy isolation!) →
            ③ Click <strong>Support Billing Paraphrase</strong> to see a 14ms Cache Hit!
          </div>
        `;
        const demoHost = document.createElement('div');
        container.appendChild(guide);
        container.appendChild(demoHost);
        return mountInteractiveDemo(demoHost);
      },
    },
    {
      id: 'simple-13',
      slug: 'takeaways-simple',
      number: 13,
      section: 'Takeaways',
      sectionIndex: 5,
      title: '4 Golden Rules & Ready for the Deep Dive?',
      subtitle: 'Everything you need to remember — plus one click to explore the full 22-slide Engineering Deep-Dive.',
      layout: 'qa',
      speakerNotes: `To recap in 4 simple rules:
1. Plain AI forgets — separate Short-Term chat from Long-Term saved notes.
2. Memory personalizes answers and must stay private per user.
3. Semantic Caching speeds up common questions by matching meaning, not exact words.
4. LangGraph connects everything into a reliable, inspectable flowchart.

Want the SQL schemas, cosine formulas, and production trade-offs? Click "Switch to Technical Deck" anytime!`,
      render: (container) => {
        container.innerHTML = `
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="card card-accent-violet">
              <h3 class="card-title">1. Keep Chat &amp; Long-Term Notes Separate</h3>
              <p style="margin-top:4px;">Scratchpad for today's thread; private database for facts that matter next month.</p>
            </div>
            <div class="card card-accent-emerald">
              <h3 class="card-title">2. Cache Meaning, Not Just Exact Words</h3>
              <p style="margin-top:4px;">Cut latency from ~1,200ms to ~15ms on repeat FAQs — but guard opposites &amp; privacy.</p>
            </div>
            <div class="card card-accent-cyan">
              <h3 class="card-title">3. Use LangGraph as the Traffic Controller</h3>
              <p style="margin-top:4px;">Model your agent as a flowchart with checkpoints, loops, and conditional shortcuts.</p>
            </div>
            <div class="card card-accent-amber">
              <h3 class="card-title">4. Privacy First: Isolate by User</h3>
              <p style="margin-top:4px;">Never share one developer’s private memories or answers through a global cache.</p>
            </div>
          </div>

          <div class="hero-actions" style="justify-content:center; margin-top:10px;">
            <button class="btn-primary" id="simple-to-tech-btn">
              ${iconSvgString('code', 16)}
              <span>Switch to Technical Deep-Dive Deck (22 Slides)</span>
            </button>
            <button class="btn-secondary" id="simple-to-demo-btn">
              ${iconSvgString('play', 15)}
              <span>Re-open Playground</span>
            </button>
          </div>
        `;
        container.querySelector('#simple-to-tech-btn')?.addEventListener('click', () => onSwitchToTechnical());
        container.querySelector('#simple-to-demo-btn')?.addEventListener('click', () => onNavigateSlug('live-demo'));
      },
    },
  ];
}
