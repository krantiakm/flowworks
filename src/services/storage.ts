import { CONTENT_LIBRARY_VERSION } from '../content/version';
import { LIFE_AREAS } from '../content/lifeAreas';
import { PATTERN_PROMPTS } from '../content/patterns';
import type { GoalRecord, LifeArea, ParticipantRecord, VulcanExport } from '../types/flowworks';

const STORAGE_KEY = 'flowworks.participant.record.v2';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createGoalRecord(params: {
  inspirationId?: string | null;
  areaIds: string[];
  title: string;
  originalAspiration?: string;
  personalReason?: string;
}): GoalRecord {
  const now = new Date().toISOString();
  return {
    id: makeId('goal'),
    inspirationId: params.inspirationId ?? null,
    areaIds: params.areaIds.length > 0 ? params.areaIds : ['learning-exploration'],
    originalAspiration: params.originalAspiration || params.title,
    title: params.title,
    personalReason: params.personalReason || '',
    baseline: '',
    desiredOutcome: '',
    selectedInterpretationId: null,
    selectedInterpretationLabel: null,
    statement: '',
    statementConfirmed: false,
    suggestedStatement: null,
    status: 'focus',
    startPeriod: 'Q1 2027 (Jan – Mar)',
    targetPeriod: '',
    horizonConfirmed: false,
    suggestedHorizon: null,
    targetDate: '',
    targetDateConfirmed: false,
    progressSignals: [],
    constraints: [],
    uncertainties: '',
    notes: '',
    approach: {
      level: 'anchored',
      customNextMoves: '',
      customRhythm: '',
      customReview: '',
      firstExperiment: '',
      reviewPoint: '',
      permittedSupport: '',
      boundaries: [],
      confirmed: false,
    },
    createdAt: now,
    updatedAt: now,
  };
}

export function createInitialRecord(): ParticipantRecord {
  const now = new Date().toISOString();
  const tz =
    typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' : 'UTC';
  const locale = typeof navigator !== 'undefined' ? navigator.language || 'en-US' : 'en-US';

  return {
    schemaVersion: 'flowworks.record.v2',
    sessionId: makeId('fw2027'),
    planningYear: 2027,
    locale,
    timezone: tz,
    contentVersion: CONTENT_LIBRARY_VERSION,
    createdAt: now,
    updatedAt: now,
    currentWorkspace: 'explore',
    openingReflections: {
      preserve: '',
      bothering: '',
      moreRoom: '',
      postponed: '',
    },
    customAreas: [],
    renamedAreas: {},
    lifeAreaIntentions: {},
    goals: [],
    activeGoalId: null,
    patterns: {},
    goalPatternLinks: [],
    planRelationships: [],
    yearComposition: {
      yearBoundaries: [],
      reflectionNote: '',
      planConfirmed: false,
      confirmedAt: null,
    },
    privacy: {
      displayName: '',
      facilitatorShareApproved: false,
      shareNotes: false,
      sharePatterns: true,
      pdfIncludeNotes: false,
      pdfIncludePatterns: true,
    },
  };
}

export function getAllAreas(record: ParticipantRecord): LifeArea[] {
  const base = LIFE_AREAS.map((a) => ({
    ...a,
    name: record.renamedAreas[a.id]?.trim() || a.name,
  }));
  return [...base, ...record.customAreas];
}

export function getActiveGoal(record: ParticipantRecord): GoalRecord | null {
  if (!record.activeGoalId) return record.goals[0] || null;
  return record.goals.find((g) => g.id === record.activeGoalId) || record.goals[0] || null;
}

export function loadRecord(): ParticipantRecord {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialRecord();
    const parsed = JSON.parse(raw) as Partial<ParticipantRecord>;
    if (parsed.schemaVersion !== 'flowworks.record.v2') {
      return createInitialRecord();
    }
    const base = createInitialRecord();
    return {
      ...base,
      ...parsed,
      openingReflections: { ...base.openingReflections, ...(parsed.openingReflections || {}) },
      yearComposition: { ...base.yearComposition, ...(parsed.yearComposition || {}) },
      privacy: { ...base.privacy, ...(parsed.privacy || {}) },
    };
  } catch {
    return createInitialRecord();
  }
}

export function saveRecord(record: ParticipantRecord): void {
  try {
    const next: ParticipantRecord = {
      ...record,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Graceful no-op if storage unavailable
  }
}

export function clearRecord(): ParticipantRecord {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialRecord();
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(text: string): ParticipantRecord {
  const parsed = JSON.parse(text) as Partial<ParticipantRecord>;
  if (!parsed || parsed.schemaVersion !== 'flowworks.record.v2') {
    throw new Error('This file is not a valid Flowworks backup (expected flowworks.record.v2).');
  }
  const base = createInitialRecord();
  return {
    ...base,
    ...parsed,
    openingReflections: { ...base.openingReflections, ...(parsed.openingReflections || {}) },
    yearComposition: { ...base.yearComposition, ...(parsed.yearComposition || {}) },
    privacy: { ...base.privacy, ...(parsed.privacy || {}) },
    updatedAt: new Date().toISOString(),
  };
}

export function buildVulcanExport(record: ParticipantRecord): VulcanExport {
  const allAreas = getAllAreas(record);
  const lifeContext = Object.entries(record.lifeAreaIntentions).map(([areaId, data]) => {
    const area = allAreas.find((a) => a.id === areaId);
    return {
      areaId,
      areaName: area?.name || areaId,
      intention: data.intention,
      note: data.note,
    };
  });

  const patterns = Object.values(record.patterns)
    .filter((p) => p.reaction !== 'not_me')
    .map((p) => {
      const prompt = PATTERN_PROMPTS.find((item) => item.id === p.patternId);
      return {
        id: p.patternId,
        title: p.customTitle || prompt?.title || p.patternId,
        personalExample: p.personalExample,
        whenItHappens: p.whenItHappens,
        whatItGives: p.whatItGives,
        whereItCosts: p.whereItCosts,
        confirmedByUser: p.confirmedByUser,
      };
    });

  return {
    schemaVersion: 'flowworks.vulcan.v2',
    exportedAt: new Date().toISOString(),
    contentVersion: record.contentVersion,
    session: {
      sessionId: record.sessionId,
      planningYear: record.planningYear,
      displayName: record.privacy.displayName.trim() || 'Participant',
      locale: record.locale,
      timezone: record.timezone,
    },
    lifeContext,
    goals: record.goals.map((g) => ({
      id: g.id,
      areaIds: g.areaIds,
      title: g.title,
      originalAspiration: g.originalAspiration,
      confirmedWording: g.statement,
      statementConfirmed: g.statementConfirmed,
      status: g.status,
      personalReason: g.personalReason,
      baseline: g.baseline,
      desiredOutcome: g.desiredOutcome,
      startPeriod: g.startPeriod,
      targetPeriod: g.targetPeriod,
      targetDate: g.targetDateConfirmed && g.targetDate ? g.targetDate : null,
      progressSignals: g.progressSignals,
      constraints: g.constraints,
      uncertainties: g.uncertainties,
      approach: {
        scaffolding: g.approach.level,
        firstExperiment: g.approach.firstExperiment,
        reviewPoint: g.approach.reviewPoint,
        permittedSupport: g.approach.permittedSupport,
        boundaries: g.approach.boundaries,
        confirmed: g.approach.confirmed,
      },
    })),
    patterns,
    goalPatternLinks: record.goalPatternLinks,
    planRelationships: record.planRelationships,
    yearBoundaries: record.yearComposition.yearBoundaries,
    planConfirmed: record.yearComposition.planConfirmed,
  };
}

export function buildFacilitatorShare(record: ParticipantRecord): Record<string, unknown> {
  const vulcan = buildVulcanExport(record);
  return {
    schemaVersion: 'flowworks.facilitator-share.v2',
    sharedAt: new Date().toISOString(),
    explicitConsent: true,
    planningYear: record.planningYear,
    participantName: vulcan.session.displayName,
    goals: vulcan.goals.filter((g) => g.status !== 'released'),
    patterns: record.privacy.sharePatterns ? vulcan.patterns : 'Withheld by participant',
    goalPatternLinks: record.privacy.sharePatterns ? vulcan.goalPatternLinks : 'Withheld by participant',
    privateNotes: record.privacy.shareNotes
      ? record.goals.map((g) => ({ goalId: g.id, title: g.title, notes: g.notes }))
      : 'Withheld by participant',
    yearBoundaries: vulcan.yearBoundaries,
    planConfirmed: vulcan.planConfirmed,
  };
}
