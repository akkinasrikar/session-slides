import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from './iconHelper.ts';

export class PresenterView {
  private root: HTMLElement;
  private slides: SlideDefinition[] = [];
  private currentIndex = 0;
  private elapsedSeconds = 0;
  private timerRunning = true;
  private intervalId: number | null = null;
  private onNavigate: (index: number) => void;
  private onClose: () => void;

  constructor(
    root: HTMLElement,
    onNavigate: (index: number) => void,
    onClose: () => void
  ) {
    this.root = root;
    this.onNavigate = onNavigate;
    this.onClose = onClose;
  }

  private formatTime(totalSec: number): string {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  private startTimer(): void {
    if (this.intervalId !== null) return;
    this.intervalId = window.setInterval(() => {
      if (this.timerRunning) {
        this.elapsedSeconds += 1;
        const timerEl = this.root.querySelector('#presenter-timer-val');
        if (timerEl) timerEl.textContent = this.formatTime(this.elapsedSeconds);
      }
    }, 1000);
  }

  open(slides: SlideDefinition[], currentIndex: number): void {
    this.slides = slides;
    this.currentIndex = currentIndex;
    this.root.classList.remove('hidden');
    this.startTimer();
    this.render();
  }

  update(currentIndex: number): void {
    this.currentIndex = currentIndex;
    if (!this.root.classList.contains('hidden')) {
      this.render();
    }
  }

  close(): void {
    this.root.classList.add('hidden');
  }

  private render(): void {
    const current = this.slides[this.currentIndex];
    const next = this.slides[this.currentIndex + 1];
    if (!current) return;

    this.root.innerHTML = `
      <div class="topbar">
        <div class="topbar-left">
          <span class="brand-dot"></span>
          <span class="section-pill">Presenter Console</span>
          <span class="topbar-crumb">Slide ${current.number} of ${this.slides.length} • ${current.section}</span>
        </div>
        <div class="topbar-actions">
          <button class="icon-btn" id="presenter-popout-btn" title="Open synced second window">
            ${iconSvgString('maximize', 14)}
            <span>Open 2nd Window</span>
          </button>
          <button class="icon-btn" id="presenter-close-btn">
            <span>Exit Presenter</span>
            <kbd>P</kbd>
          </button>
        </div>
      </div>

      <div class="presenter-body">
        <div class="presenter-left">
          <div class="presenter-card" style="flex: 0 0 auto;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
              <div>
                <div style="font-size:0.74rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.06em;">Elapsed Talk Time</div>
                <div class="presenter-timer" id="presenter-timer-val">${this.formatTime(this.elapsedSeconds)}</div>
              </div>
              <div style="display:flex; gap:8px;">
                <button class="demo-btn-sm" id="presenter-toggle-timer">${this.timerRunning ? 'Pause' : 'Resume'}</button>
                <button class="demo-btn-sm" id="presenter-reset-timer">Reset</button>
              </div>
            </div>
          </div>

          <div class="presenter-card" style="flex: 1;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <span class="tag cyan">Speaker Notes</span>
              <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-muted);">#/${current.slug}</span>
            </div>
            <h3 style="margin:0 0 10px; font-size:1.1rem; color:var(--text-primary);">${current.title}</h3>
            <div class="presenter-notes">${current.speakerNotes}</div>
          </div>
        </div>

        <div class="presenter-right">
          <div class="presenter-card" style="flex: 1;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <span class="tag violet">Current Slide Summary</span>
              <div style="display:flex; gap:6px;">
                <button class="nav-btn" id="presenter-prev" ${this.currentIndex === 0 ? 'disabled' : ''}>${iconSvgString('chevronLeft', 15)}</button>
                <button class="nav-btn" id="presenter-next" ${this.currentIndex === this.slides.length - 1 ? 'disabled' : ''}>${iconSvgString('chevronRight', 15)}</button>
              </div>
            </div>
            <div class="presenter-preview-box" id="presenter-current-preview"></div>
          </div>

          <div class="presenter-card" style="flex: 0 0 165px;">
            <span class="tag emerald" style="align-self:flex-start; margin-bottom:8px;">Up Next</span>
            ${
              next
                ? `<div style="font-weight:700; font-size:1rem; color:var(--text-primary);">${String(next.number).padStart(2, '0')}. ${next.title}</div>
                   <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:6px;">${next.subtitle ?? next.section}</div>`
                : `<div style="color:var(--text-muted); font-size:0.9rem;">Final slide reached (Q&amp;A).</div>`
            }
          </div>
        </div>
      </div>
    `;

    const previewBox = this.root.querySelector<HTMLElement>('#presenter-current-preview');
    if (previewBox) {
      const miniHeader = document.createElement('div');
      miniHeader.innerHTML = `
        <div style="font-size:0.75rem; color:var(--accent-cyan); font-family:var(--font-mono);">${current.section}</div>
        <div style="font-size:1.15rem; font-weight:700; margin:4px 0 8px;">${current.title}</div>
        ${current.subtitle ? `<div style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:12px;">${current.subtitle}</div>` : ''}
      `;
      previewBox.appendChild(miniHeader);
      const bodyWrap = document.createElement('div');
      bodyWrap.style.zoom = '0.72';
      previewBox.appendChild(bodyWrap);
      current.render(bodyWrap);
    }

    this.root.querySelector('#presenter-close-btn')?.addEventListener('click', () => this.onClose());
    this.root.querySelector('#presenter-prev')?.addEventListener('click', () => {
      if (this.currentIndex > 0) this.onNavigate(this.currentIndex - 1);
    });
    this.root.querySelector('#presenter-next')?.addEventListener('click', () => {
      if (this.currentIndex < this.slides.length - 1) this.onNavigate(this.currentIndex + 1);
    });
    this.root.querySelector('#presenter-toggle-timer')?.addEventListener('click', () => {
      this.timerRunning = !this.timerRunning;
      this.render();
    });
    this.root.querySelector('#presenter-reset-timer')?.addEventListener('click', () => {
      this.elapsedSeconds = 0;
      this.render();
    });
    this.root.querySelector('#presenter-popout-btn')?.addEventListener('click', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('presenter', '1');
      window.open(url.toString(), 'SessionSlidesPresenter', 'width=1200,height=780');
    });
  }
}
