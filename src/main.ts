import './styles/main.css';
import './styles/components.css';
import './styles/print.css';

import { buildAllSlides, buildSimplifiedSlides } from './slides/index.ts';
import type { SlideDefinition } from './types/presentation.ts';
import { iconSvgString } from './components/iconHelper.ts';
import { OverviewModal } from './components/overviewModal.ts';
import { PresenterView } from './components/presenterView.ts';

type DeckMode = 'technical' | 'simple';

const TECHNICAL_SECTIONS = [
  { index: 1, label: '1. Problem', slug: 'title' },
  { index: 2, label: '2. Memory', slug: 'what-is-agent-memory' },
  { index: 3, label: '3. Cache', slug: 'what-is-semantic-caching' },
  { index: 4, label: '4. LangGraph', slug: 'what-is-langgraph' },
  { index: 5, label: '5. Takeaways', slug: 'production-takeaways' },
];

const SIMPLE_SECTIONS = [
  { index: 1, label: '1. Problem', slug: 'title' },
  { index: 2, label: '2. Memory', slug: 'agent-memory-simple' },
  { index: 3, label: '3. Cache', slug: 'semantic-cache-simple' },
  { index: 4, label: '4. LangGraph', slug: 'langgraph-simple' },
  { index: 5, label: '5. Takeaways', slug: 'takeaways-simple' },
];

class PresentationApp {
  private root: HTMLElement;
  private technicalSlides: SlideDefinition[];
  private simpleSlides: SlideDefinition[];
  private deckMode: DeckMode = 'technical';
  private currentIndex = 0;
  private notesOpen = false;
  private presenterOpen = false;
  private overviewOpen = false;
  private activeCleanup: (() => void) | void = undefined;
  private channel: BroadcastChannel | null = null;
  private overviewModal!: OverviewModal;
  private presenterView!: PresenterView;
  private printPrepared = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.technicalSlides = buildAllSlides((slug) => this.goToSlug(slug));
    this.simpleSlides = buildSimplifiedSlides(
      (slug) => this.goToSlug(slug),
      () => this.setDeckMode('technical')
    );

    if ('BroadcastChannel' in window) {
      this.channel = new BroadcastChannel('session_slides_sync');
      this.channel.onmessage = (ev) => {
        if (ev.data?.type === 'NAVIGATE' && typeof ev.data.index === 'number') {
          if (ev.data.mode && ev.data.mode !== this.deckMode) {
            this.deckMode = ev.data.mode;
            this.printPrepared = false;
            this.renderSectionDots();
            this.updateModeButton();
          }
          this.goToIndex(ev.data.index, false);
        }
      };
    }

    this.initShell();
    this.syncFromHash();

    const params = new URLSearchParams(window.location.search);
    if (params.get('presenter') === '1') {
      this.togglePresenter(true);
    }

    window.addEventListener('hashchange', () => this.syncFromHash());
    window.addEventListener('keydown', (e) => this.handleKeydown(e));
    window.addEventListener('beforeprint', () => {
      void this.ensurePrintDom();
    });
  }

  private get slides(): SlideDefinition[] {
    return this.deckMode === 'simple' ? this.simpleSlides : this.technicalSlides;
  }

  private initShell(): void {
    this.root.innerHTML = `
      <header class="topbar">
        <div class="topbar-left">
          <span class="brand-dot"></span>
          <span class="section-pill" id="topbar-section"></span>
          <span class="topbar-crumb" id="topbar-crumb"></span>
        </div>
        <div class="topbar-actions">
          <button class="icon-btn deck-toggle-btn" id="btn-deck-mode" title="Toggle Simplified vs Technical Deck (M)">
            ${iconSvgString('sparkles', 15)}
            <span class="btn-label" id="deck-mode-label">Simple Mode</span>
            <kbd>M</kbd>
          </button>
          <button class="icon-btn" id="btn-overview" title="Slide Overview (O)">
            ${iconSvgString('grid', 15)}
            <span class="btn-label">Overview</span>
            <kbd>O</kbd>
          </button>
          <button class="icon-btn" id="btn-demo" title="Interactive Lab (D)">
            ${iconSvgString('play', 15)}
            <span class="btn-label">Live Demo</span>
            <kbd>D</kbd>
          </button>
          <button class="icon-btn" id="btn-notes" title="Toggle Speaker Notes (N)">
            ${iconSvgString('fileText', 15)}
            <span class="btn-label">Notes</span>
            <kbd>N</kbd>
          </button>
          <button class="icon-btn" id="btn-presenter" title="Presenter Mode (P)">
            ${iconSvgString('presentation', 15)}
            <span class="btn-label">Presenter</span>
            <kbd>P</kbd>
          </button>
          <button class="icon-btn" id="btn-print" title="Export Deck to PDF">
            ${iconSvgString('printer', 15)}
            <span class="btn-label">PDF</span>
          </button>
          <button class="icon-btn" id="btn-fullscreen" title="Fullscreen (F)">
            ${iconSvgString('maximize', 15)}
            <kbd>F</kbd>
          </button>
        </div>
      </header>

      <div class="stage-wrapper">
        <main class="stage" id="slide-stage"></main>
        <aside class="notes-drawer hidden" id="notes-drawer">
          <div class="notes-drawer-header">
            <span>Speaker Notes</span>
            <button class="demo-btn-sm" id="btn-close-notes">Close</button>
          </div>
          <div class="notes-drawer-body" id="notes-drawer-body"></div>
        </aside>
      </div>

      <footer class="bottombar">
        <div class="progress-track">
          <div class="progress-fill" id="progress-fill"></div>
        </div>
        <div class="nav-controls">
          <button class="nav-btn" id="btn-prev" title="Previous Slide (←)">${iconSvgString('chevronLeft', 16)}</button>
          <span class="slide-counter" id="slide-counter">01 / ${this.slides.length}</span>
          <button class="nav-btn" id="btn-next" title="Next Slide (→)">${iconSvgString('chevronRight', 16)}</button>
        </div>
        <div class="section-dots" id="section-dots"></div>
        <div class="shortcut-hint">← → Space • M Simple Mode</div>
      </footer>

      <div class="modal-backdrop hidden" id="overview-modal"></div>
      <div class="presenter-overlay hidden" id="presenter-overlay"></div>
      <div class="print-container" id="print-container"></div>
    `;

    this.overviewModal = new OverviewModal(
      this.root.querySelector<HTMLElement>('#overview-modal')!,
      (idx) => this.goToIndex(idx),
      () => this.toggleOverview(false)
    );

    this.presenterView = new PresenterView(
      this.root.querySelector<HTMLElement>('#presenter-overlay')!,
      (idx) => this.goToIndex(idx),
      () => this.togglePresenter(false)
    );

    this.renderSectionDots();
    this.updateModeButton();

    this.root.querySelector('#btn-deck-mode')?.addEventListener('click', () => {
      this.setDeckMode(this.deckMode === 'simple' ? 'technical' : 'simple');
    });
    this.root.querySelector('#btn-prev')?.addEventListener('click', () => this.prev());
    this.root.querySelector('#btn-next')?.addEventListener('click', () => this.next());
    this.root.querySelector('#btn-notes')?.addEventListener('click', () => this.toggleNotes());
    this.root.querySelector('#btn-close-notes')?.addEventListener('click', () => this.toggleNotes(false));
    this.root.querySelector('#btn-overview')?.addEventListener('click', () => this.toggleOverview());
    this.root.querySelector('#btn-presenter')?.addEventListener('click', () => this.togglePresenter());
    this.root.querySelector('#btn-demo')?.addEventListener('click', () => this.goToSlug('live-demo'));
    this.root.querySelector('#btn-fullscreen')?.addEventListener('click', () => void this.toggleFullscreen());
    this.root.querySelector('#btn-print')?.addEventListener('click', () => void this.exportPdf());
  }

  private renderSectionDots(): void {
    const container = this.root.querySelector<HTMLElement>('#section-dots');
    if (!container) return;
    const sections = this.deckMode === 'simple' ? SIMPLE_SECTIONS : TECHNICAL_SECTIONS;

    container.innerHTML = sections
      .map(
        (sec) => `
        <button class="section-dot-btn" data-sec-idx="${sec.index}" data-sec-slug="${sec.slug}">
          <span class="dot-indicator"></span>
          <span>${sec.label}</span>
        </button>
      `
      )
      .join('');

    container.querySelectorAll<HTMLButtonElement>('[data-sec-slug]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.secSlug;
        if (slug) this.goToSlug(slug);
      });
    });
  }

  private updateModeButton(): void {
    const btn = this.root.querySelector('#btn-deck-mode');
    const label = this.root.querySelector('#deck-mode-label');
    if (!btn || !label) return;

    const isSimple = this.deckMode === 'simple';
    btn.classList.toggle('active', isSimple);
    label.textContent = isSimple ? 'Simple Mode: ON' : 'Simple Mode';
  }

  private setDeckMode(nextMode: DeckMode): void {
    if (this.deckMode === nextMode) return;
    const currentSectionIdx = this.slides[this.currentIndex]?.sectionIndex ?? 1;
    const wasOnDemo = this.slides[this.currentIndex]?.slug === 'live-demo';

    this.deckMode = nextMode;
    this.printPrepared = false;
    this.renderSectionDots();
    this.updateModeButton();

    let targetIndex = 0;
    if (wasOnDemo) {
      const demoIdx = this.slides.findIndex((s) => s.slug === 'live-demo');
      if (demoIdx >= 0) targetIndex = demoIdx;
    } else if (this.currentIndex > 0) {
      const secMatch = this.slides.findIndex((s) => s.sectionIndex === currentSectionIdx);
      if (secMatch >= 0) targetIndex = secMatch;
    }

    this.goToIndex(targetIndex);
    if (this.overviewOpen) {
      this.overviewModal.open(this.slides, this.currentIndex);
    }
    if (this.presenterOpen) {
      this.presenterView.open(this.slides, this.currentIndex);
    }
  }

  private syncFromHash(): void {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) {
      this.goToIndex(0, false);
      return;
    }

    let slugOrNum = raw;
    if (raw.startsWith('simple/')) {
      this.deckMode = 'simple';
      slugOrNum = raw.slice('simple/'.length);
    } else if (raw === 'simple') {
      this.deckMode = 'simple';
      slugOrNum = 'title';
    } else {
      this.deckMode = 'technical';
    }

    this.printPrepared = false;
    this.renderSectionDots();
    this.updateModeButton();

    const bySlug = this.slides.findIndex((s) => s.slug === slugOrNum);
    if (bySlug >= 0) {
      this.goToIndex(bySlug, false);
      return;
    }

    const num = Number(slugOrNum);
    if (!Number.isNaN(num) && num >= 1 && num <= this.slides.length) {
      this.goToIndex(num - 1, false);
      return;
    }

    this.goToIndex(0, false);
  }

  private goToSlug(slug: string): void {
    const idx = this.slides.findIndex((s) => s.slug === slug);
    if (idx >= 0) {
      this.goToIndex(idx);
    }
  }

  private goToIndex(index: number, broadcast = true): void {
    const clamped = Math.max(0, Math.min(this.slides.length - 1, index));
    this.currentIndex = clamped;
    const slide = this.slides[clamped];

    const prefix = this.deckMode === 'simple' ? 'simple/' : '';
    const expectedHash = `#/${prefix}${slide.slug}`;
    if (window.location.hash !== expectedHash) {
      history.replaceState(null, '', expectedHash);
    }

    if (broadcast && this.channel) {
      this.channel.postMessage({ type: 'NAVIGATE', index: clamped, mode: this.deckMode });
    }

    this.renderCurrentSlide();
  }

  private renderCurrentSlide(): void {
    if (typeof this.activeCleanup === 'function') {
      this.activeCleanup();
      this.activeCleanup = undefined;
    }

    const slide = this.slides[this.currentIndex];
    const stage = this.root.querySelector<HTMLElement>('#slide-stage')!;

    const frame = document.createElement('div');
    frame.className = 'slide-frame';

    if (slide.layout !== 'hero' && slide.layout !== 'qa') {
      const header = document.createElement('div');
      header.className = 'slide-header';
      header.innerHTML = `
        <div class="slide-eyebrow">
          <span>${this.deckMode === 'simple' ? 'Simple Mode • ' : ''}Section ${slide.sectionIndex}: ${slide.section}</span>
          <span>•</span>
          <span>Slide ${String(slide.number).padStart(2, '0')}</span>
        </div>
        <h2 class="slide-title">${slide.title}</h2>
        ${slide.subtitle ? `<p class="slide-subtitle">${slide.subtitle}</p>` : ''}
      `;
      frame.appendChild(header);
    }

    const body = document.createElement('div');
    body.className = 'slide-body';
    frame.appendChild(body);

    stage.innerHTML = '';
    stage.appendChild(frame);

    this.activeCleanup = slide.render(body);

    // Update topbar & progress
    const sectionBadge = this.deckMode === 'simple' ? `Simple • ${slide.section}` : slide.section;
    this.root.querySelector('#topbar-section')!.textContent = sectionBadge;
    this.root.querySelector('#topbar-crumb')!.textContent = `${String(slide.number).padStart(2, '0')} — ${slide.title}`;
    this.root.querySelector('#slide-counter')!.textContent = `${String(slide.number).padStart(2, '0')} / ${this.slides.length}`;

    const pct = ((this.currentIndex + 1) / this.slides.length) * 100;
    this.root.querySelector<HTMLElement>('#progress-fill')!.style.width = `${pct}%`;

    (this.root.querySelector('#btn-prev') as HTMLButtonElement).disabled = this.currentIndex === 0;
    (this.root.querySelector('#btn-next') as HTMLButtonElement).disabled = this.currentIndex === this.slides.length - 1;

    this.root.querySelectorAll<HTMLButtonElement>('[data-sec-idx]').forEach((btn) => {
      const active = Number(btn.dataset.secIdx) === slide.sectionIndex;
      btn.classList.toggle('active', active);
    });

    this.root.querySelector('#btn-demo')?.classList.toggle('active', slide.slug === 'live-demo');

    // Speaker notes
    this.root.querySelector('#notes-drawer-body')!.textContent = slide.speakerNotes;
    if (this.presenterOpen) {
      this.presenterView.update(this.currentIndex);
    }
  }

  private prev(): void {
    if (this.currentIndex > 0) this.goToIndex(this.currentIndex - 1);
  }

  private next(): void {
    if (this.currentIndex < this.slides.length - 1) this.goToIndex(this.currentIndex + 1);
  }

  private toggleNotes(force?: boolean): void {
    this.notesOpen = force ?? !this.notesOpen;
    this.root.querySelector('#notes-drawer')?.classList.toggle('hidden', !this.notesOpen);
    this.root.querySelector('#btn-notes')?.classList.toggle('active', this.notesOpen);
  }

  private toggleOverview(force?: boolean): void {
    this.overviewOpen = force ?? !this.overviewOpen;
    if (this.overviewOpen) {
      this.overviewModal.open(this.slides, this.currentIndex);
    } else {
      this.overviewModal.close();
    }
  }

  private togglePresenter(force?: boolean): void {
    this.presenterOpen = force ?? !this.presenterOpen;
    if (this.presenterOpen) {
      this.presenterView.open(this.slides, this.currentIndex);
    } else {
      this.presenterView.close();
    }
    this.root.querySelector('#btn-presenter')?.classList.toggle('active', this.presenterOpen);
  }

  private async toggleFullscreen(): Promise<void> {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if blocked by browser
    }
  }

  private async ensurePrintDom(): Promise<void> {
    if (this.printPrepared) return;
    const printContainer = this.root.querySelector<HTMLElement>('#print-container')!;
    printContainer.innerHTML = '';

    for (const s of this.slides) {
      const page = document.createElement('section');
      page.className = 'print-slide-page';

      if (s.layout !== 'hero' && s.layout !== 'qa') {
        const hdr = document.createElement('div');
        hdr.className = 'slide-header';
        hdr.innerHTML = `
          <div class="slide-eyebrow">${this.deckMode === 'simple' ? 'Simple Mode • ' : ''}Section ${s.sectionIndex}: ${s.section} • Slide ${String(s.number).padStart(2, '0')}</div>
          <h2 class="slide-title">${s.title}</h2>
          ${s.subtitle ? `<p class="slide-subtitle">${s.subtitle}</p>` : ''}
        `;
        page.appendChild(hdr);
      }

      const body = document.createElement('div');
      body.className = 'slide-body';
      page.appendChild(body);
      s.render(body);
      printContainer.appendChild(page);
    }

    await new Promise((r) => setTimeout(r, 450));
    this.printPrepared = true;
  }

  private async exportPdf(): Promise<void> {
    await this.ensurePrintDom();
    window.print();
  }

  private handleKeydown(e: KeyboardEvent): void {
    const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    if (isTyping) return;

    if (e.key === 'Escape') {
      if (this.overviewOpen) this.toggleOverview(false);
      else if (this.presenterOpen) this.togglePresenter(false);
      else if (this.notesOpen) this.toggleNotes(false);
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      this.next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      this.prev();
    } else if (e.key === ' ') {
      if (activeTag === 'BUTTON') return;
      e.preventDefault();
      if (e.shiftKey) this.prev();
      else this.next();
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.goToIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.goToIndex(this.slides.length - 1);
    } else if (e.key.toLowerCase() === 'f') {
      void this.toggleFullscreen();
    } else if (e.key.toLowerCase() === 'n') {
      this.toggleNotes();
    } else if (e.key.toLowerCase() === 'p') {
      this.togglePresenter();
    } else if (e.key.toLowerCase() === 'o' || e.key.toLowerCase() === 'g') {
      this.toggleOverview();
    } else if (e.key.toLowerCase() === 'd') {
      this.goToSlug('live-demo');
    } else if (e.key.toLowerCase() === 'm') {
      this.setDeckMode(this.deckMode === 'simple' ? 'technical' : 'simple');
    }
  }
}

const appRoot = document.querySelector<HTMLElement>('#app');
if (appRoot) {
  new PresentationApp(appRoot);
}
