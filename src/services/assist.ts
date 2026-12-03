import type { ApproachLevel, GoalInterpretation } from '../types/flowworks';

export interface InterpretResponse {
  source: string;
  note?: string;
  interpretations: GoalInterpretation[];
}

export interface ClarifyResponse {
  source: string;
  focusField: string;
  question: string;
  prompts: string[];
}

export interface SuggestWordingResponse {
  source: string;
  confirmed: false;
  suggestedStatement: string;
  suggestedHorizon: string;
  recommendedApproach: ApproachLevel;
  rationale: string;
  mode: 'concrete' | 'exploratory';
}

export interface SurfaceConnectionsResponse {
  source: string;
  connections: Array<{
    patternId: string;
    patternTitle: string;
    observation: string;
    confirmed: false;
  }>;
  conflictHint: string;
}

function localFallback(job: string, payload: Record<string, unknown>): unknown {
  const rough = String(payload.roughDescription || payload.title || 'this aspiration').trim();
  const cleanTopic = rough
    .replace(/^i want to\s+/i, '')
    .replace(/^i['’]?d like to\s+/i, '')
    .replace(/\.$/, '')
    .trim();

  if (job === 'interpret') {
    return {
      source: 'editorial-guide',
      note: 'Using built-in editorial guide (offline-safe). All interpretations remain unconfirmed until you choose.',
      interpretations: [
        {
          id: `custom-outcome-${Date.now()}`,
          label: 'Reach a tangible milestone',
          summary: `Shape "${cleanTopic}" around one clear, finished outcome you can verify.`,
          suggestedStatement: `Complete one well-scoped milestone for ${cleanTopic} over the next quarter.`,
          mode: 'concrete',
        },
        {
          id: `custom-practice-${Date.now() + 1}`,
          label: 'Build a restoring weekly practice',
          summary: `Focus on showing up consistently for ${cleanTopic} without tying it to an external test.`,
          suggestedStatement: `Protect a calm weekly practice around ${cleanTopic} that genuinely fits my energy.`,
          mode: 'concrete',
        },
        {
          id: `custom-explore-${Date.now() + 2}`,
          label: 'Keep it intentionally exploratory',
          summary: `Run small low-stakes experiments around ${cleanTopic} before committing to a fixed target.`,
          suggestedStatement: `Explore ${cleanTopic} through three small experiments to see whether I want to go deeper.`,
          mode: 'exploratory',
        },
      ],
    } satisfies InterpretResponse;
  }

  if (job === 'clarify') {
    const unresolved = Array.isArray(payload.unresolved) ? (payload.unresolved as string[]) : [];
    let question = `If "${cleanTopic}" went well over the next few months, what would feel noticeably different in an ordinary week?`;
    let focusField = 'outcome';
    if (unresolved.includes('timeframe')) {
      question = 'Does this want to be a short 6-week experiment, a 3-month seasonal chapter, or a gentle year-long practice?';
      focusField = 'timeframe';
    } else if (unresolved.includes('signals')) {
      question = 'What is one concrete, non-perfectionist sign that would tell you this is genuinely working?';
      focusField = 'signals';
    } else if (unresolved.includes('constraints')) {
      question = 'What in your real week competes for this same time or energy—and what are you unwilling to trade away?';
      focusField = 'constraints';
    }
    return {
      source: 'editorial-guide',
      focusField,
      question,
      prompts: [
        'Picture an ordinary Tuesday or Saturday where this is working.',
        'Name one thing this goal explicitly does NOT need to become.',
      ],
    } satisfies ClarifyResponse;
  }

  if (job === 'suggest_wording') {
    const isExploratory = Boolean(payload.isExploratory);
    const horizon = String(payload.horizon || 'This quarter (3 months)');
    return {
      source: 'editorial-guide',
      confirmed: false,
      suggestedStatement: isExploratory
        ? `Explore ${cleanTopic} gently across ${horizon.toLowerCase()}, paying attention to what sparks energy before locking a fixed target.`
        : `Make steady, visible progress on ${cleanTopic} over ${horizon.toLowerCase()}, supported by a realistic rhythm that respects my current boundaries.`,
      suggestedHorizon: horizon,
      recommendedApproach: isExploratory ? 'flexible' : 'anchored',
      rationale: isExploratory
        ? 'Exploratory goals thrive on a flexible menu of next moves and light milestone check-ins.'
        : 'An anchored weekly rhythm protects momentum without turning a personal aspiration into a rigid chore.',
      mode: isExploratory ? 'exploratory' : 'concrete',
    } satisfies SuggestWordingResponse;
  }

  const patterns = Array.isArray(payload.patterns)
    ? (payload.patterns as Array<{ id: string; title: string }>)
    : [];
  const approach = String(payload.approach || 'anchored');
  return {
    source: 'editorial-guide',
    connections: patterns.slice(0, 3).map((p) => ({
      patternId: p.id,
      patternTitle: p.title,
      observation:
        approach === 'structured'
          ? `Check how "${p.title}" responds to fixed dates and prepared sessions—supportive or confining?`
          : approach === 'flexible'
            ? `Notice how "${p.title}" affects returning to this goal between bursts.`
            : `Consider how "${p.title}" shapes your weekly anchor on busy weeks.`,
      confirmed: false,
    })),
    conflictHint:
      Number(payload.constraintsCount || 0) > 0
        ? 'You named real constraints—verify your first experiment fits inside an ordinary, imperfect week.'
        : 'Consider naming at least one boundary so this goal does not quietly expand.',
  } satisfies SurfaceConnectionsResponse;
}

async function callBoundedJob<T>(job: string, payload: Record<string, unknown>): Promise<T> {
  try {
    const res = await fetch('/api/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job, payload }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch {
    return localFallback(job, payload) as T;
  }
}

export const assistService = {
  interpret: (payload: { roughDescription: string; areaName?: string }) =>
    callBoundedJob<InterpretResponse>('interpret', payload),
  clarify: (payload: { title: string; statement: string; unresolved: string[] }) =>
    callBoundedJob<ClarifyResponse>('clarify', payload),
  suggestWording: (payload: {
    title: string;
    personalReason?: string;
    horizon?: string;
    isExploratory: boolean;
  }) => callBoundedJob<SuggestWordingResponse>('suggest_wording', payload),
  surfaceConnections: (payload: {
    title: string;
    approach: ApproachLevel;
    constraintsCount: number;
    patterns: Array<{ id: string; title: string }>;
  }) => callBoundedJob<SurfaceConnectionsResponse>('surface_connections', payload),
};
