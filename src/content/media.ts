const AREA_IMAGES: Record<string, string> = {
  'body-energy': './images/body-energy.jpg',
  'mind-inner': './images/mind-inner.jpg',
  'relationships-belonging': './images/relationships-belonging.jpg',
  'work-craft': './images/work-craft.jpg',
  'money-security': './images/money-security.jpg',
  'learning-exploration': './images/learning-exploration.jpg',
  'meaning-contribution': './images/meaning-contribution.jpg',
  'everyday-enjoyment': './images/everyday-enjoyment.jpg',
};

const GOAL_DIRECT_IMAGES: Record<string, string> = {
  'evening-energy-after-work': './images/body-energy.jpg',
  'build-strength-foundation': './images/movement-mat.jpg',
  'restore-sleep-rhythm': './images/sleep-sanctuary.jpg',
  'run-or-walk-endurance': './images/coastal-retreat.jpg',
  'mobility-pain-free-body': './images/movement-mat.jpg',
  'calm-nourishing-eating': './images/artisan-cooking.jpg',
  'outdoor-nature-time': './images/coastal-retreat.jpg',
  'individual-time-with-children': './images/family-reading.jpg',
  'make-new-friends-as-adult': './images/cafe-friends.jpg',
  'deepen-close-friendships': './images/cafe-friends.jpg',
  'nurture-partner-ritual': './images/relationships-belonging.jpg',
  'host-warm-gatherings': './images/relationships-belonging.jpg',
  'family-presence-traditions': './images/family-reading.jpg',
  'learn-guitar': './images/learning-exploration.jpg',
  'finish-creative-project': './images/creative-studio.jpg',
  'write-personal-essays': './images/mind-inner.jpg',
  'sketch-visual-journal': './images/creative-studio.jpg',
  'photograph-with-intention': './images/coastal-retreat.jpg',
  'read-deeply-books': './images/books-library.jpg',
  'learn-new-language': './images/cafe-friends.jpg',
  'study-history-philosophy-science': './images/books-library.jpg',
  'handcraft-wood-textile': './images/creative-studio.jpg',
  'cook-from-scratch': './images/artisan-cooking.jpg',
  'contribute-to-a-cause': './images/meaning-contribution.jpg',
  'civic-stewardship-local-care': './images/meaning-contribution.jpg',
  'protect-unhurried-sabbath': './images/coastal-retreat.jpg',
  'screen-light-evenings-mornings': './images/sleep-sanctuary.jpg',
  'reflective-journaling-practice': './images/mind-inner.jpg',
  'slow-travel-or-mini-retreat': './images/coastal-retreat.jpg',
  'create-dedicated-studio-corner': './images/work-craft.jpg',
  'warm-lighting-and-atmosphere': './images/sleep-sanctuary.jpg',
  'tend-plants-or-garden': './images/meaning-contribution.jpg',
  'build-calm-emergency-buffer': './images/money-security.jpg',
};

const ALL_EDITORIAL_POOL = [
  './images/body-energy.jpg',
  './images/creative-studio.jpg',
  './images/cafe-friends.jpg',
  './images/books-library.jpg',
  './images/artisan-cooking.jpg',
  './images/coastal-retreat.jpg',
  './images/sleep-sanctuary.jpg',
  './images/family-reading.jpg',
  './images/movement-mat.jpg',
  './images/mind-inner.jpg',
  './images/relationships-belonging.jpg',
  './images/work-craft.jpg',
  './images/money-security.jpg',
  './images/learning-exploration.jpg',
  './images/meaning-contribution.jpg',
  './images/everyday-enjoyment.jpg',
];

export const HERO_WELCOME_IMAGE = './images/hero-welcome.jpg';

export function getAreaImage(areaId: string | null | undefined): string {
  if (!areaId) return HERO_WELCOME_IMAGE;
  return AREA_IMAGES[areaId] || HERO_WELCOME_IMAGE;
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns a distinct, thematically matched editorial photograph for each goal card
 * so scrolling through a filtered area never repeats the exact same image on every card.
 */
export function getGoalImage(
  goalOrInspirationId: string | null | undefined,
  areaId: string | null | undefined,
  fallbackIndex?: number,
): string {
  if (goalOrInspirationId && GOAL_DIRECT_IMAGES[goalOrInspirationId]) {
    return GOAL_DIRECT_IMAGES[goalOrInspirationId];
  }
  if (goalOrInspirationId) {
    const idx = stableHash(goalOrInspirationId) % ALL_EDITORIAL_POOL.length;
    return ALL_EDITORIAL_POOL[idx];
  }
  if (typeof fallbackIndex === 'number') {
    return ALL_EDITORIAL_POOL[fallbackIndex % ALL_EDITORIAL_POOL.length];
  }
  return getAreaImage(areaId);
}
