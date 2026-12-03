export type WorkspaceId =
  | 'explore'
  | 'discover'
  | 'concrete'
  | 'patterns'
  | 'approach'
  | 'compose';

export type AreaIntention = 'keep' | 'improve' | 'explore' | 'later';

export type ApproachLevel = 'flexible' | 'anchored' | 'structured';

export type GoalStatus = 'exploratory' | 'focus' | 'maintenance' | 'deferred' | 'released';

export type PatternReaction = 'resonates' | 'sometimes' | 'not_me';

export type PatternRelationType = 'supporting' | 'friction' | 'both' | 'uncertain';

export type PatternStance =
  | 'use'
  | 'surroundings'
  | 'practise'
  | 'renegotiate'
  | 'defer_release';

export type PlanRelationType = 'reinforcement' | 'dependency' | 'conflict' | 'trade_off';

export interface LifeArea {
  id: string;
  name: string;
  tagline: string;
  description: string;
  reflectionPrompt: string;
  accentHex: string;
  isCustom?: boolean;
}

export interface GoalInterpretation {
  id: string;
  label: string;
  summary: string;
  suggestedStatement: string;
  mode: 'concrete' | 'exploratory';
}

export interface ApproachBlueprint {
  summary: string;
  nextMoves: string;
  rhythm: string;
  review: string;
  firstExperiment: string;
}

export interface GoalInspiration {
  id: string;
  areaId: string;
  title: string;
  roughPrompt: string;
  kind?: 'ambition' | 'maintenance' | 'recovery' | 'enjoyment' | 'contribution';
  interpretations: GoalInterpretation[];
  specificityQuestions: string[];
  progressSignals: string[];
  constraintsAndTradeoffs: string[];
  approaches: Record<ApproachLevel, ApproachBlueprint>;
}

export interface PatternPrompt {
  id: string;
  title: string;
  category:
    | 'Starting & Finishing'
    | 'Energy & Rhythm'
    | 'Structure & Freedom'
    | 'Attention & Standards'
    | 'People & Environment'
    | 'Personal Observation';
  summary: string;
  whereItHelps: string;
  whereItCreatesFriction: string;
  examplePrompt: string;
  isCustom?: boolean;
  adaptations: Record<
    PatternStance,
    {
      label: string;
      suggestion: string;
    }
  >;
}

export interface SuggestedField<T> {
  value: T;
  source: 'curated' | 'editorial-guide' | 'ai';
  confirmed: boolean;
}

export interface GoalApproach {
  level: ApproachLevel;
  customNextMoves: string;
  customRhythm: string;
  customReview: string;
  firstExperiment: string;
  reviewPoint: string;
  permittedSupport: string;
  boundaries: string[];
  confirmed: boolean;
}

export interface GoalRecord {
  id: string;
  inspirationId: string | null;
  areaIds: string[];
  originalAspiration: string;
  title: string;
  personalReason: string;
  baseline: string;
  desiredOutcome: string;
  selectedInterpretationId: string | null;
  selectedInterpretationLabel: string | null;
  statement: string;
  statementConfirmed: boolean;
  suggestedStatement: SuggestedField<string> | null;
  status: GoalStatus;
  startPeriod: string;
  targetPeriod: string;
  horizonConfirmed: boolean;
  suggestedHorizon: SuggestedField<string> | null;
  targetDate: string;
  targetDateConfirmed: boolean;
  progressSignals: string[];
  constraints: string[];
  uncertainties: string;
  notes: string;
  approach: GoalApproach;
  createdAt: string;
  updatedAt: string;
}

export interface PatternEntry {
  patternId: string;
  reaction: PatternReaction;
  personalExample: string;
  whenItHappens: string;
  whatItGives: string;
  whereItCosts: string;
  confirmedByUser: boolean;
  isCustom?: boolean;
  customTitle?: string;
  customSummary?: string;
}

export interface GoalPatternLink {
  id: string;
  goalId: string;
  patternId: string;
  relationType: PatternRelationType;
  participantExplanation: string;
  chosenStance: PatternStance | null;
  chosenAdaptationNote: string;
  confirmedByUser: boolean;
}

export interface PlanRelationship {
  id: string;
  fromGoalId: string;
  toGoalId: string;
  type: PlanRelationType;
  note: string;
  confirmedByUser: boolean;
}

export interface YearComposition {
  yearBoundaries: string[];
  reflectionNote: string;
  planConfirmed: boolean;
  confirmedAt: string | null;
}

export interface PrivacySettings {
  displayName: string;
  facilitatorShareApproved: boolean;
  shareNotes: boolean;
  sharePatterns: boolean;
  pdfIncludeNotes: boolean;
  pdfIncludePatterns: boolean;
}

export interface ParticipantRecord {
  schemaVersion: 'flowworks.record.v2';
  sessionId: string;
  planningYear: number;
  locale: string;
  timezone: string;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
  currentWorkspace: WorkspaceId;
  openingReflections: {
    preserve: string;
    bothering: string;
    moreRoom: string;
    postponed: string;
  };
  customAreas: LifeArea[];
  renamedAreas: Record<string, string>;
  lifeAreaIntentions: Record<string, { intention: AreaIntention; note: string }>;
  goals: GoalRecord[];
  activeGoalId: string | null;
  patterns: Record<string, PatternEntry>;
  goalPatternLinks: GoalPatternLink[];
  planRelationships: PlanRelationship[];
  yearComposition: YearComposition;
  privacy: PrivacySettings;
}

export interface VulcanExport {
  schemaVersion: 'flowworks.vulcan.v2';
  exportedAt: string;
  contentVersion: string;
  session: {
    sessionId: string;
    planningYear: number;
    displayName: string;
    locale: string;
    timezone: string;
  };
  lifeContext: Array<{
    areaId: string;
    areaName: string;
    intention: AreaIntention;
    note: string;
  }>;
  goals: Array<{
    id: string;
    areaIds: string[];
    title: string;
    originalAspiration: string;
    confirmedWording: string;
    statementConfirmed: boolean;
    status: GoalStatus;
    personalReason: string;
    baseline: string;
    desiredOutcome: string;
    startPeriod: string;
    targetPeriod: string;
    targetDate: string | null;
    progressSignals: string[];
    constraints: string[];
    uncertainties: string;
    approach: {
      scaffolding: ApproachLevel;
      firstExperiment: string;
      reviewPoint: string;
      permittedSupport: string;
      boundaries: string[];
      confirmed: boolean;
    };
  }>;
  patterns: Array<{
    id: string;
    title: string;
    personalExample: string;
    whenItHappens: string;
    whatItGives: string;
    whereItCosts: string;
    confirmedByUser: boolean;
  }>;
  goalPatternLinks: GoalPatternLink[];
  planRelationships: PlanRelationship[];
  yearBoundaries: string[];
  planConfirmed: boolean;
}
