import type { SlideDefinition } from '../types/presentation.ts';
import { createSection1Slides } from './section1.ts';
import { createSection2Slides } from './section2.ts';
import { createSection3Slides } from './section3.ts';
import { createSection4Slides } from './section4.ts';
import { createSection5Slides } from './section5.ts';
import { createSimplifiedSlides } from './simplified.ts';

export function buildAllSlides(onNavigateSlug: (slug: string) => void): SlideDefinition[] {
  return [
    ...createSection1Slides(onNavigateSlug),
    ...createSection2Slides(),
    ...createSection3Slides(),
    ...createSection4Slides(),
    ...createSection5Slides(onNavigateSlug),
  ];
}

export function buildSimplifiedSlides(
  onNavigateSlug: (slug: string) => void,
  onSwitchToTechnical: () => void
): SlideDefinition[] {
  return createSimplifiedSlides(onNavigateSlug, onSwitchToTechnical);
}
