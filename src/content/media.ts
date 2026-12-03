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

export const HERO_WELCOME_IMAGE = './images/hero-welcome.jpg';

export function getAreaImage(areaId: string | null | undefined): string {
  if (!areaId) return HERO_WELCOME_IMAGE;
  return AREA_IMAGES[areaId] || HERO_WELCOME_IMAGE;
}
