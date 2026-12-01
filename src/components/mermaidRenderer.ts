import mermaid from 'mermaid';

let initialized = false;
let renderCounter = 0;

function ensureMermaidInit(): void {
  if (initialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    themeVariables: {
      darkMode: true,
      background: '#0a0f1a',
      primaryColor: '#11223a',
      primaryTextColor: '#f1f5f9',
      primaryBorderColor: '#38bdf8',
      lineColor: '#64748b',
      secondaryColor: '#1b1736',
      tertiaryColor: '#0e2923',
      textColor: '#e2e8f0',
      fontSize: '14px',
    },
    flowchart: {
      curve: 'basis',
      padding: 16,
      htmlLabels: true,
    },
  });
  initialized = true;
}

export async function renderMermaidDiagram(
  container: HTMLElement,
  definition: string,
  caption?: string
): Promise<void> {
  ensureMermaidInit();
  renderCounter += 1;
  const id = `mermaid-svg-${renderCounter}-${Date.now().toString(36)}`;

  container.classList.add('mermaid-card');
  container.innerHTML = `<div style="color: var(--text-muted); font-family: var(--font-mono); font-size: 0.78rem;">Rendering architecture diagram...</div>`;

  try {
    const { svg } = await mermaid.render(id, definition.trim());
    container.innerHTML = svg + (caption ? `<div class="mermaid-caption">${caption}</div>` : '');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    container.innerHTML = `<pre style="color: var(--accent-rose); font-size: 0.78rem;">Diagram render error: ${msg}</pre>`;
  }
}
