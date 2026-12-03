import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers, Link2, Plus, Sparkles, X } from 'lucide-react';
import { getInspirationById } from '../../content/goalInspirations';
import { PATTERN_PROMPTS } from '../../content/patterns';
import { getActiveGoal } from '../../services/storage';
import { assistService, type SurfaceConnectionsResponse } from '../../services/assist';
import type {
  ApproachLevel,
  GoalPatternLink,
  GoalRecord,
  ParticipantRecord,
  PatternEntry,
  PatternStance,
} from '../../types/flowworks';

const STRUCTURE_LEVELS: Array<{
  id: ApproachLevel;
  sliderVal: number;
  continuumLabel: string;
  title: string;
  tagline: string;
  defaultNextMoves: string;
  defaultRhythm: string;
  defaultReview: string;
}> = [
  {
    id: 'flexible',
    sliderVal: 0,
    continuumLabel: 'More freedom',
    title: 'Flexible approach',
    tagline: 'Choose among next moves and work in bursts',
    defaultNextMoves: 'Keep a small collection of possible next moves ready whenever energy aligns.',
    defaultRhythm: 'Work in productive bursts without forcing rigid daily slots.',
    defaultReview: 'Review at meaningful milestones.',
  },
  {
    id: 'anchored',
    sliderVal: 1,
    continuumLabel: 'A few anchors',
    title: 'Anchored approach',
    tagline: 'Minimum rhythm with flexible timing',
    defaultNextMoves: 'Choose one clear weekly focus that keeps momentum light.',
    defaultRhythm: 'A weekly commitment with flexible timing — protect a minimum rhythm.',
    defaultReview: 'Review weekly and adjust gently.',
  },
  {
    id: 'structured',
    sliderVal: 2,
    continuumLabel: 'More scaffolding',
    title: 'Structured approach',
    tagline: 'Scheduled sessions and a defined sequence',
    defaultNextMoves: 'Follow a defined sequence with each session prepared in advance.',
    defaultRhythm: 'Scheduled sessions on fixed days with clear preparation.',
    defaultReview: 'Use explicit checkpoints and dates.',
  },
];

const STANCE_ORDER: PatternStance[] = ['use', 'surroundings', 'practise', 'renegotiate', 'defer_release'];

interface FindApproachWorkspaceProps {
  record: ParticipantRecord;
  onUpdateGoal: (goalId: string, updater: (prev: GoalRecord) => GoalRecord) => void;
  onUpdatePattern: (patternId: string, updater: (prev: PatternEntry | undefined) => PatternEntry | null) => void;
  onUpsertGoalPatternLink: (
    goalId: string,
    patternId: string,
    updater: (prev: GoalPatternLink | undefined) => GoalPatternLink | null,
  ) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function FindApproachWorkspace({
  record,
  onUpdateGoal,
  onUpdatePattern,
  onUpsertGoalPatternLink,
  onBack,
  onContinue,
}: FindApproachWorkspaceProps) {
  const goal = getActiveGoal(record);
  const [connectionsHint, setConnectionsHint] = useState<SurfaceConnectionsResponse | null>(null);
  const [assistBusy, setAssistBusy] = useState(false);
  const [newBoundary, setNewBoundary] = useState('');

  if (!goal) {
    return (
      <section className="fw-card" style={{ maxWidth: 640 }}>
        <p className="fw-section-label">Workspace 5 · Find an approach</p>
        <h1 className="fw-title" style={{ fontSize: 28 }}>No active goal selected</h1>
        <p className="fw-subtitle">Select or create a goal first to design its approach.</p>
      </section>
    );
  }

  const inspiration = getInspirationById(goal.inspirationId);
  const level = goal.approach.level;
  const levelMeta = STRUCTURE_LEVELS.find((s) => s.id === level)!;
  const blueprint = inspiration?.approaches[level];
  const goalLinks = record.goalPatternLinks.filter((l) => l.goalId === goal.id);

  const patchApproach = (updater: (prev: GoalRecord['approach']) => GoalRecord['approach']) => {
    onUpdateGoal(goal.id, (prev) => ({ ...prev, approach: updater(prev.approach) }));
  };

  const activeNextMoves = goal.approach.customNextMoves || blueprint?.nextMoves || levelMeta.defaultNextMoves;
  const activeRhythm = goal.approach.customRhythm || blueprint?.rhythm || levelMeta.defaultRhythm;
  const activeReview = goal.approach.customReview || blueprint?.review || levelMeta.defaultReview;
  const suggestedFirstExperiment =
    blueprint?.firstExperiment || 'Try a manageable routine for two weeks, review whether it helps, and adjust.';

  const handleSelectLevel = (nextLevel: ApproachLevel) => {
    const nextBp = inspiration?.approaches[nextLevel];
    patchApproach((prev) => ({
      ...prev,
      level: nextLevel,
      customNextMoves: '',
      customRhythm: '',
      customReview: '',
      firstExperiment: prev.firstExperiment || nextBp?.firstExperiment || '',
      confirmed: false,
    }));
  };

  const handleQuickConnect = (patternId: string) => {
    onUpdatePattern(patternId, (prev) =>
      prev || {
        patternId,
        reaction: 'resonates',
        personalExample: '',
        whenItHappens: '',
        whatItGives: '',
        whereItCosts: '',
        confirmedByUser: true,
      },
    );
    onUpsertGoalPatternLink(goal.id, patternId, (prev) =>
      prev || {
        id: `link-${goal.id}-${patternId}`,
        goalId: goal.id,
        patternId,
        relationType: 'both',
        participantExplanation: '',
        chosenStance: null,
        chosenAdaptationNote: '',
        confirmedByUser: true,
      },
    );
  };

  const handleSurfaceConnections = async () => {
    setAssistBusy(true);
    try {
      const res = await assistService.surfaceConnections({
        title: goal.title,
        approach: level,
        constraintsCount: goal.constraints.length,
        patterns: goalLinks.map((lk) => {
          const pEntry = record.patterns[lk.patternId];
          const pDef = PATTERN_PROMPTS.find((item) => item.id === lk.patternId);
          return { id: lk.patternId, title: pEntry?.customTitle || pDef?.title || lk.patternId };
        }),
      });
      setConnectionsHint(res);
    } finally {
      setAssistBusy(false);
    }
  };

  return (
    <section aria-labelledby="ws-approach-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Layers size={14} />
          Workspace 5 of 6 · Find an approach
        </div>
        <h1 id="ws-approach-title" className="fw-title">
          Choose the right amount of scaffolding for “{goal.title}”
        </h1>
        <p className="fw-subtitle">
          This control represents the <strong>amount of scaffolding for this specific goal</strong>—not a personality
          score. A flexible route can still pursue a specific outcome and timeline.
        </p>
      </div>

      {/* SCAFFOLDING CONTINUUM */}
      <div className="fw-structure-control">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 3 }}>
              Scaffolding Continuum · Live Workflow Preview
            </p>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 19 }}>
              {goal.statement || goal.title}
            </div>
          </div>
          {goal.approach.confirmed ? (
            <span className="fw-badge fw-badge-confirmed">
              <Check size={11} />
              Approach confirmed
            </span>
          ) : (
            <span className="fw-badge fw-badge-unconfirmed">Testable choice</span>
          )}
        </div>

        {/* Accessible Range Slider */}
        <div style={{ marginTop: 14 }}>
          <input
            id="scaffolding-slider"
            type="range"
            min={0}
            max={2}
            step={1}
            className="fw-scaffolding-slider"
            value={levelMeta.sliderVal}
            aria-label="Scaffolding continuum: More freedom, A few anchors, More scaffolding"
            onChange={(e) => {
              const idx = Number(e.target.value);
              handleSelectLevel(STRUCTURE_LEVELS[idx].id);
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
            <span>More freedom</span>
            <span>A few anchors</span>
            <span>More scaffolding</span>
          </div>
        </div>

        <div className="fw-structure-track" role="radiogroup" aria-label="Select approach scaffolding">
          {STRUCTURE_LEVELS.map((opt) => {
            const selected = level === opt.id;
            return (
              <button
                key={opt.id}
                id={`approach-level-${opt.id}`}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`fw-structure-option ${selected ? 'is-selected' : ''}`}
                onClick={() => handleSelectLevel(opt.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14.5 }}>{opt.continuumLabel}</strong>
                  {selected && <Check size={15} style={{ color: 'var(--brand-aubergine)' }} />}
                </div>
                <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{opt.tagline}</span>
              </button>
            );
          })}
        </div>

        <div className="fw-approach-transform">
          <div className="fw-approach-pillar">
            <p className="fw-section-label" style={{ color: 'var(--brand-aubergine)' }}>Next Moves</p>
            <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.5 }}>{activeNextMoves}</p>
            <input
              type="text"
              className="fw-input"
              style={{ fontSize: 12.5, padding: '6px 9px' }}
              placeholder="Customise next moves (optional)…"
              value={goal.approach.customNextMoves}
              onChange={(e) => patchApproach((prev) => ({ ...prev, customNextMoves: e.target.value }))}
            />
          </div>

          <div className="fw-approach-pillar">
            <p className="fw-section-label" style={{ color: 'var(--brand-aubergine)' }}>Rhythm & Timing</p>
            <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.5 }}>{activeRhythm}</p>
            <input
              type="text"
              className="fw-input"
              style={{ fontSize: 12.5, padding: '6px 9px' }}
              placeholder="Customise rhythm (optional)…"
              value={goal.approach.customRhythm}
              onChange={(e) => patchApproach((prev) => ({ ...prev, customRhythm: e.target.value }))}
            />
          </div>

          <div className="fw-approach-pillar">
            <p className="fw-section-label" style={{ color: 'var(--brand-aubergine)' }}>Review Cadence</p>
            <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.5 }}>{activeReview}</p>
            <input
              type="text"
              className="fw-input"
              style={{ fontSize: 12.5, padding: '6px 9px' }}
              placeholder="Customise review style (optional)…"
              value={goal.approach.customReview}
              onChange={(e) => patchApproach((prev) => ({ ...prev, customReview: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* PATTERN-GOAL RELATIONSHIPS & 5 LEGITIMATE RESPONSES */}
      <div className="fw-card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 4 }}>
              Pattern-Aware Design · Five Legitimate Responses
            </p>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: 0 }}>
              Work with your linked patterns—without assuming you must change
            </h2>
          </div>
          <button id="btn-surface-connections" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleSurfaceConnections}>
            <Sparkles size={14} />
            {assistBusy ? 'Checking…' : 'Surface possible tensions'}
          </button>
        </div>

        {connectionsHint && (
          <div className="fw-suggestion-box" style={{ marginBottom: 16 }}>
            <span className="fw-badge fw-badge-unconfirmed" style={{ marginBottom: 6 }}>
              Hypothesis · {connectionsHint.source.startsWith('ai') ? 'Live AI' : 'Editorial guide'}
            </span>
            <p style={{ margin: '0 0 6px', fontSize: 13.5, fontWeight: 600 }}>{connectionsHint.conflictHint}</p>
            {connectionsHint.connections.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--ink-secondary)' }}>
                {connectionsHint.connections.map((c) => (
                  <li key={c.patternId}>{c.observation}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {goalLinks.length === 0 ? (
          <div style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
            <p style={{ margin: '0 0 10px', fontSize: 14, color: 'var(--ink-secondary)' }}>
              No patterns linked to this goal yet. Try linking one below to see how Flowworks adapts your plan:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['start-not-finish', 'resist-rigid-rules', 'burst-energy'].map((pid) => {
                const p = PATTERN_PROMPTS.find((item) => item.id === pid);
                if (!p) return null;
                return (
                  <button key={pid} type="button" className="fw-btn fw-btn-sm" onClick={() => handleQuickConnect(pid)}>
                    <Link2 size={13} />
                    Link “{p.title}”
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {goalLinks.map((lk) => {
              const pEntry = record.patterns[lk.patternId];
              const prompt = PATTERN_PROMPTS.find((p) => p.id === lk.patternId);
              const title = pEntry?.customTitle || prompt?.title || lk.patternId;

              return (
                <div
                  key={lk.id}
                  style={{
                    border: '1px solid var(--border-hairline)',
                    borderRadius: 'var(--radius-md)',
                    padding: 16,
                    background: 'var(--bg-surface)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, margin: 0 }}>
                      {title}
                    </h3>
                    <span className="fw-badge fw-badge-slate" style={{ textTransform: 'capitalize' }}>
                      {lk.relationType}
                    </span>
                  </div>

                  {pEntry?.personalExample && (
                    <p style={{ margin: '0 0 10px', fontSize: 13, fontStyle: 'italic', color: 'var(--ink-secondary)' }}>
                      Your observation: “{pEntry.personalExample}”
                    </p>
                  )}

                  <div className="fw-stance-grid">
                    {STANCE_ORDER.map((stance) => {
                      const adapt = prompt?.adaptations[stance] || {
                        label: stance.replace('_', ' / '),
                        suggestion: 'Adapt your approach in a way that feels workable.',
                      };
                      const selected = lk.chosenStance === stance;
                      return (
                        <button
                          key={stance}
                          id={`stance-${lk.patternId}-${stance}`}
                          type="button"
                          className={`fw-stance-btn ${selected ? 'is-selected' : ''}`}
                          onClick={() =>
                            onUpsertGoalPatternLink(goal.id, lk.patternId, (prev) =>
                              prev
                                ? {
                                    ...prev,
                                    chosenStance: stance,
                                    chosenAdaptationNote: adapt.suggestion,
                                  }
                                : null,
                            )
                          }
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <strong style={{ fontSize: 13, color: selected ? 'var(--brand-teal)' : 'var(--ink-primary)' }}>
                              {adapt.label}
                            </strong>
                            {selected && <Check size={14} style={{ color: 'var(--brand-teal)' }} />}
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                            {adapt.suggestion}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {lk.chosenStance && (
                    <div style={{ marginTop: 10 }}>
                      <label className="fw-section-label" style={{ display: 'block', marginBottom: 4 }}>
                        Your concrete adjustment (editable)
                      </label>
                      <input
                        type="text"
                        className="fw-input"
                        style={{ fontSize: 13 }}
                        value={lk.chosenAdaptationNote}
                        onChange={(e) =>
                          onUpsertGoalPatternLink(goal.id, lk.patternId, (prev) =>
                            prev ? { ...prev, chosenAdaptationNote: e.target.value } : null,
                          )
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FIRST EXPERIMENT, REVIEW POINT, SUPPORT & BOUNDARIES */}
      <div className="fw-card" style={{ display: 'grid', gap: 16 }}>
        <p className="fw-section-label" style={{ margin: 0 }}>First Experiment, Review Point & Boundaries</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          <div>
            <label htmlFor="first-experiment-input" className="fw-section-label" style={{ display: 'block' }}>
              First experiment (testable next step)
            </label>
            <textarea
              id="first-experiment-input"
              className="fw-textarea"
              style={{ minHeight: 74 }}
              placeholder={suggestedFirstExperiment}
              value={goal.approach.firstExperiment}
              onChange={(e) => patchApproach((prev) => ({ ...prev, firstExperiment: e.target.value }))}
            />
            {!goal.approach.firstExperiment && (
              <button
                type="button"
                className="fw-btn fw-btn-sm fw-btn-ghost"
                style={{ marginTop: 4 }}
                onClick={() => patchApproach((prev) => ({ ...prev, firstExperiment: suggestedFirstExperiment }))}
              >
                Use suggested first experiment
              </button>
            )}
          </div>

          <div>
            <label htmlFor="review-point-input" className="fw-section-label" style={{ display: 'block' }}>
              Review point (when to evaluate & adjust)
            </label>
            <textarea
              id="review-point-input"
              className="fw-textarea"
              style={{ minHeight: 74 }}
              placeholder="e.g., Two weeks from start — 15-minute check on whether this helps."
              value={goal.approach.reviewPoint}
              onChange={(e) => patchApproach((prev) => ({ ...prev, reviewPoint: e.target.value }))}
            />
          </div>
        </div>

        <div>
          <label htmlFor="permitted-support-input" className="fw-section-label" style={{ display: 'block' }}>
            Permitted support (people, tools, or environment that would help)
          </label>
          <input
            id="permitted-support-input"
            type="text"
            className="fw-input"
            placeholder="e.g., Finishing partner, weekly class, or quiet Saturday morning coffee shop…"
            value={goal.approach.permittedSupport}
            onChange={(e) => patchApproach((prev) => ({ ...prev, permittedSupport: e.target.value }))}
          />
        </div>

        <div>
          <label className="fw-section-label" style={{ display: 'block' }}>
            Boundaries to protect for this goal
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="fw-input"
              placeholder="e.g., Avoid weight-focused tracking; protect sleep before 11 p.m."
              value={newBoundary}
              onChange={(e) => setNewBoundary(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newBoundary.trim()) {
                  e.preventDefault();
                  patchApproach((prev) => ({ ...prev, boundaries: [...prev.boundaries, newBoundary.trim()] }));
                  setNewBoundary('');
                }
              }}
            />
            <button
              type="button"
              className="fw-btn"
              onClick={() => {
                if (!newBoundary.trim()) return;
                patchApproach((prev) => ({ ...prev, boundaries: [...prev.boundaries, newBoundary.trim()] }));
                setNewBoundary('');
              }}
            >
              <Plus size={15} />
              Add
            </button>
          </div>
          {goal.approach.boundaries.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
              {goal.approach.boundaries.map((b) => (
                <span key={b} className="fw-badge fw-badge-neutral" style={{ padding: '5px 10px' }}>
                  {b}
                  <button
                    type="button"
                    style={{ border: 'none', background: 'transparent', padding: 0, marginLeft: 4, display: 'inline-flex' }}
                    onClick={() =>
                      patchApproach((prev) => ({ ...prev, boundaries: prev.boundaries.filter((x) => x !== b) }))
                    }
                    aria-label={`Remove ${b}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            id="btn-confirm-approach"
            type="button"
            className={`fw-btn ${goal.approach.confirmed ? 'fw-btn-sage' : 'fw-btn-primary'}`}
            onClick={() =>
              patchApproach((prev) => ({
                ...prev,
                firstExperiment: prev.firstExperiment || suggestedFirstExperiment,
                reviewPoint: prev.reviewPoint || 'Two weeks from start — review and adjust gently.',
                confirmed: true,
              }))
            }
          >
            <Check size={15} />
            {goal.approach.confirmed ? 'Approach confirmed' : 'Confirm this approach'}
          </button>
        </div>
      </div>

      <div className="fw-stage-footer">
        <button type="button" className="fw-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Recognize patterns
        </button>
        <button id="btn-approach-continue" type="button" className="fw-btn fw-btn-primary" onClick={onContinue}>
          Compose {record.planningYear} & PDF
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
