import type { SlideDefinition } from '../types/presentation.ts';
import { iconSvgString } from './iconHelper.ts';

export class OverviewModal {
  private root: HTMLElement;
  private onSelect: (index: number) => void;
  private onClose: () => void;

  constructor(root: HTMLElement, onSelect: (index: number) => void, onClose: () => void) {
    this.root = root;
    this.onSelect = onSelect;
    this.onClose = onClose;
  }

  open(slides: SlideDefinition[], currentIndex: number): void {
    this.root.classList.remove('hidden');
    this.root.innerHTML = `
      <div class="overview-header">
        <div>
          <span class="tag cyan">Slide Navigator</span>
          <h2 style="margin: 6px 0 0; font-size: 1.35rem;">All ${slides.length} Slides — Jump to Section</h2>
        </div>
        <button class="icon-btn" id="overview-close-btn">
          <span>Close</span>
          <kbd>Esc</kbd>
        </button>
      </div>
      <div class="overview-grid">
        ${slides
          .map(
            (s, i) => `
          <button class="overview-card ${i === currentIndex ? 'current' : ''}" data-slide-index="${i}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="overview-num">${String(s.number).padStart(2, '0')} / ${slides.length}</span>
              <span class="overview-section">${s.section}</span>
            </div>
            <div class="overview-title">${s.title}</div>
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:auto;">#/${s.slug}</div>
          </button>
        `
          )
          .join('')}
      </div>
    `;

    this.root.querySelector('#overview-close-btn')?.addEventListener('click', () => this.onClose());

    this.root.querySelectorAll<HTMLButtonElement>('[data-slide-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slideIndex);
        this.onSelect(idx);
        this.onClose();
      });
    });

    const closeBtn = this.root.querySelector('#overview-close-btn');
    if (closeBtn) {
      closeBtn.insertAdjacentHTML('afterbegin', iconSvgString('grid', 15));
    }
  }

  close(): void {
    this.root.classList.add('hidden');
  }
}
