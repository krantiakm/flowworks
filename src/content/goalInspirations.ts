import type { GoalInspiration } from '../types/flowworks';
import { CREATIVE_CRAFT_INSPIRATIONS } from './inspirations/featured';
import { CATALOG_INSPIRATIONS } from './inspirations/catalog';
import { BRIEF_SIGNATURE_INSPIRATIONS } from './inspirations/briefExamples';

/**
 * Maps legacy area IDs onto the 8 exact adaptable discovery lenses from the
 * Vulcan & Flowworks brief, ensuring a balanced 10 inspirations per area (80 total)
 * while showcasing every signature example from the brief.
 */
const AREA_REMAP: Record<string, string> = {
  'health-vitality': 'body-energy',
  'rest-inner-life': 'mind-inner',
  'relationships-community': 'relationships-belonging',
  'work-mastery': 'work-craft',
  'financial-steadiness': 'money-security',
  'learning-curiosity': 'learning-exploration',
  'creative-craft': 'learning-exploration',
  'home-environment': 'everyday-enjoyment',
};

// Specific items reassigned to give Meaning & Contribution and Everyday Life balanced 10-item sets
const ITEM_AREA_OVERRIDES: Record<string, string> = {
  'mentoring-or-giving-back': 'meaning-contribution',
  'local-community-belonging': 'meaning-contribution',
  'low-waste-sustainable-home': 'meaning-contribution',
  'spiritual-or-meaning-anchor': 'meaning-contribution',
  'cook-from-scratch': 'everyday-enjoyment',
  'reclaim-play-and-unproductive-joy': 'everyday-enjoyment',
  'slow-travel-or-mini-retreat': 'everyday-enjoyment',
  'outdoor-nature-time': 'body-energy',
  'learn-guitar': 'learning-exploration',
  'finish-creative-project': 'learning-exploration',
  'write-personal-essays': 'learning-exploration',
  'sketch-visual-journal': 'learning-exploration',
  'photograph-with-intention': 'learning-exploration',
  'learn-new-language': 'learning-exploration',
  'read-deeply-books': 'learning-exploration',
  'learn-coding-or-ai-tools': 'learning-exploration',
  'study-history-philosophy-science': 'learning-exploration',
  'handcraft-wood-textile': 'learning-exploration',
  'media-and-critical-thinking': 'mind-inner',
  'keep-commonplace-notebook': 'mind-inner',
  'deep-music-film-appreciation': 'mind-inner',
};

// Drop items superseded by the brief's exact signature inspirations to keep exact 10 per area
const EXCLUDED_IDS = new Set([
  'playful-sport-movement',
  'make-music-production',
  'storytelling-speaking',
  'curate-personal-archive',
  'nature-literacy-field-study',
  'learn-history-of-place',
  'hands-on-practical-skill',
  'prepare-smooth-move-or-transition',
  'simplify-wardrobe-and-mornings',
]);

// Title adjustments to reflect brief phrasing naturally
const TITLE_OVERRIDES: Record<string, string> = {
  'learn-new-language': 'Become conversational in a language',
  'build-calm-emergency-buffer': 'Build financial breathing room',
};

function buildCuratedLibrary(): GoalInspiration[] {
  const combined = [...CREATIVE_CRAFT_INSPIRATIONS, ...CATALOG_INSPIRATIONS]
    .filter((item) => !EXCLUDED_IDS.has(item.id))
    .map((item) => {
      const nextArea = ITEM_AREA_OVERRIDES[item.id] || AREA_REMAP[item.areaId] || item.areaId;
      return {
        ...item,
        areaId: nextArea,
        title: TITLE_OVERRIDES[item.id] || item.title,
      };
    });

  // Put brief signature inspirations first so workshop participants see them immediately
  const merged = [...BRIEF_SIGNATURE_INSPIRATIONS, ...combined];

  // Ensure exact 10 per area across the 8 areas
  const counts: Record<string, number> = {};
  const balanced: GoalInspiration[] = [];
  for (const item of merged) {
    const c = counts[item.areaId] || 0;
    if (c < 10) {
      counts[item.areaId] = c + 1;
      balanced.push(item);
    }
  }
  return balanced;
}

export const GOAL_INSPIRATIONS: GoalInspiration[] = buildCuratedLibrary();

export function getInspirationById(id: string | null | undefined): GoalInspiration | undefined {
  if (!id) return undefined;
  return GOAL_INSPIRATIONS.find((item) => item.id === id);
}

export function getInspirationsByArea(areaId: string): GoalInspiration[] {
  return GOAL_INSPIRATIONS.filter((item) => item.areaId === areaId);
}
