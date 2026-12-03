import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Compass,
  HelpCircle,
  Plus,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { getInspirationById } from '../../content/goalInspirations';
import { getActiveGoal, getAllAreas } from '../../services/storage';
import { assistService, type ClarifyResponse } from '../../services/assist';
import type { GoalInterpretation, GoalRecord, ParticipantRecord } from '../../types/flowworks';

type ConcreteStep = 'interpretation' | 'wording' | 'timeline' | 'signals' | 'constraints';

const START_PERIOD_OPTIONS = [
  'Q1 2027 (Jan – Mar)',
  'Q2 2027 (Apr – Jun)',
  'Q3 2027 (Jul – Sep)',
  'Q4 2027 (Oct – Dec)',
  'Already underway',
];

const TARGET_PERIOD_OPTIONS = [
  '6-week experiment',
  'Q1 2027 (by March)',
  'Q2 2027 (by June)',
  'Q3 2027 (by September)',
  'Q4 2027 (by December)',
  'Ongoing across 2027',
  'Open / Direction for now',
];

interface MakeConcreteWorkspaceProps {
  record: ParticipantRecord;
  onUpdateGoal: (goalId: string, updater: (prev: GoalRecord) => GoalRecord) => void;
  onSelectGoal: (goalId: string) => void;
  onBack: () => void;
  onContinue: () => void;
  onJumpToDiscover: () => void;
}

export function MakeConcreteWorkspace({
  record,
  onUpdateGoal,
  onSelectGoal,
  onBack,
  onContinue,
  onJumpToDiscover,
}: MakeConcreteWorkspaceProps) {
  const goal = getActiveGoal(record);
  const allAreas = getAllAreas(record);

  const [step, setStep] = useState<ConcreteStep>('interpretation');
  const [customInterps, setCustomInterps] = useState<GoalInterpretation[]>([]);
  const [assistBusy, setAssistBusy] = useState(false);
  const [clarifyNote, setClarifyNote] = useState<ClarifyResponse | null>(null);
  const [newSignal, setNewSignal] = useState('');
  const [newConstraint, setNewConstraint] = useState('');

  if (!goal) {
    return (
      <section className="fw-card" style={{ maxWidth: 640 }}>
        <p className="fw-section-label">Workspace 3 · Make a goal concrete</p>
        <h1 className="fw-title" style={{ fontSize: 28 }}>
          Choose a possibility first
        </h1>
        <p className="fw-subtitle" style={{ marginBottom: 18 }}>
          Pick an example (such as “Have enough energy after work”, “Learn guitar”, or “Finish a creative project”) or
          introduce your own rough aspiration in Workspace 2.
        </p>
        <button type="button" className="fw-btn fw-btn-primary" onClick={onJumpToDiscover}>
          Go to Discover possibilities
          <ArrowRight size={15} />
        </button>
      </section>
    );
  }

  const inspiration = getInspirationById(goal.inspirationId);
  const isExploratory = goal.status === 'exploratory';
  const availableInterpretations = inspiration?.interpretations || customInterps;
  const patchGoal = (updater: (prev: GoalRecord) => GoalRecord) => onUpdateGoal(goal.id, updater);

  const handleSelectInterpretation = (interp: GoalInterpretation) => {
    patchGoal((prev) => ({
      ...prev,
      selectedInterpretationId: interp.id,
      selectedInterpretationLabel: interp.label,
      status: interp.mode === 'exploratory' ? 'exploratory' : prev.status === 'exploratory' ? 'focus' : prev.status,
      suggestedStatement: {
        value: interp.suggestedStatement,
        source: inspiration ? 'curated' : 'editorial-guide',
        confirmed: false,
      },
      suggestedHorizon:
        !prev.targetPeriod && interp.mode === 'exploratory'
          ? { value: 'Open / Direction for now', source: 'curated', confirmed: false }
          : prev.suggestedHorizon,
    }));
  };

  const handleRunInterpretAssist = async () => {
    setAssistBusy(true);
    try {
      const areaName = allAreas.find((a) => goal.areaIds.includes(a.id))?.name;
      const res = await assistService.interpret({ roughDescription: goal.originalAspiration || goal.title, areaName });
      if (Array.isArray(res.interpretations) && res.interpretations.length > 0) {
        setCustomInterps(res.interpretations);
      }
    } finally {
      setAssistBusy(false);
    }
  };

  const handleRunClarify = async () => {
    setAssistBusy(true);
    try {
      const unresolved: string[] = [];
      if (!goal.statementConfirmed) unresolved.push('outcome');
      if (!goal.horizonConfirmed && !isExploratory) unresolved.push('timeframe');
      if (goal.progressSignals.length === 0) unresolved.push('signals');
      if (goal.constraints.length === 0) unresolved.push('constraints');
      const res = await assistService.clarify({ title: goal.title, statement: goal.statement, unresolved });
      setClarifyNote(res);
    } finally {
      setAssistBusy(false);
    }
  };

  const handleSuggestWording = async () => {
    setAssistBusy(true);
    try {
      const res = await assistService.suggestWording({
        title: goal.title,
        personalReason: goal.personalReason,
        horizon: goal.targetPeriod,
        isExploratory,
      });
      patchGoal((prev) => ({
        ...prev,
        suggestedStatement: {
          value: res.suggestedStatement,
          source: res.source.startsWith('ai') ? 'ai' : 'editorial-guide',
          confirmed: false,
        },
        suggestedHorizon:
          !prev.horizonConfirmed && res.suggestedHorizon
            ? {
                value: res.suggestedHorizon,
                source: res.source.startsWith('ai') ? 'ai' : 'editorial-guide',
                confirmed: false,
              }
            : prev.suggestedHorizon,
      }));
    } finally {
      setAssistBusy(false);
    }
  };

  const toggleItem = (list: string[], item: string): string[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const toggleArea = (areaId: string) => {
    patchGoal((prev) => {
      const exists = prev.areaIds.includes(areaId);
      if (exists && prev.areaIds.length === 1) return prev; // keep at least one lens
      return {
        ...prev,
        areaIds: exists ? prev.areaIds.filter((a) => a !== areaId) : [...prev.areaIds, areaId],
      };
    });
  };

  const resolutionItems: Array<{
    step: ConcreteStep;
    label: string;
    status: 'confirmed' | 'suggested' | 'exploratory' | 'open';
    detail: string;
  }> = [
    {
      step: 'interpretation',
      label: 'Direction / Interpretation',
      status: goal.selectedInterpretationLabel ? 'confirmed' : 'open',
      detail: goal.selectedInterpretationLabel || 'Not yet distinguished',
    },
    {
      step: 'wording',
      label: 'Outcome & baseline',
      status: goal.statementConfirmed
        ? 'confirmed'
        : goal.suggestedStatement || goal.statement
          ? 'suggested'
          : 'open',
      detail: goal.statementConfirmed
        ? 'Confirmed in your own words'
        : goal.suggestedStatement
          ? 'Unconfirmed suggestion waiting'
          : goal.statement
            ? 'Drafted — click Confirm when ready'
            : 'Undecided',
    },
    {
      step: 'timeline',
      label: 'Start & target timeline',
      status: isExploratory
        ? 'exploratory'
        : goal.horizonConfirmed
          ? 'confirmed'
          : goal.suggestedHorizon
            ? 'suggested'
            : 'open',
      detail: isExploratory
        ? 'Kept as a direction for now'
        : goal.horizonConfirmed
          ? `${goal.startPeriod} → ${goal.targetPeriod}`
          : goal.suggestedHorizon
            ? `Suggested: ${goal.suggestedHorizon.value}`
            : 'Timeframe undecided',
    },
    {
      step: 'signals',
      label: 'Observable progress signals',
      status: goal.progressSignals.length > 0 ? 'confirmed' : 'open',
      detail:
        goal.progressSignals.length > 0
          ? `${goal.progressSignals.length} signal${goal.progressSignals.length > 1 ? 's' : ''} chosen`
          : 'Qualitative or concrete evidence',
    },
    {
      step: 'constraints',
      label: 'Constraints & uncertainties',
      status: goal.constraints.length > 0 || goal.uncertainties ? 'confirmed' : 'open',
      detail:
        goal.constraints.length > 0
          ? `${goal.constraints.length} constraint${goal.constraints.length > 1 ? 's' : ''} noted`
          : goal.uncertainties
            ? 'Uncertainties named'
            : 'Not yet examined',
    },
  ];

  const stepsOrder: ConcreteStep[] = ['interpretation', 'wording', 'timeline', 'signals', 'constraints'];
  const currentStepIdx = stepsOrder.indexOf(step);

  return (
    <section aria-labelledby="ws-concrete-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Target size={14} />
          Workspace 3 of 6 · Make a goal concrete
        </div>
        <h1 id="ws-concrete-title" className="fw-title">
          Shape “{goal.title}” without false precision
        </h1>
        <p className="fw-subtitle">
          Qualitative evidence can be just as specific as numbers. Work through one question at a time—nothing is marked
          confirmed until you accept it.
        </p>

        {/* Goal Switcher if multiple goals exist */}
        {record.goals.length > 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {record.goals.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`fw-chip ${g.id === goal.id ? 'is-active' : ''}`}
                onClick={() => onSelectGoal(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="fw-concrete-grid">
        <div>
          {/* PART 1: THE GOAL TAKING SHAPE */}
          <div className={`fw-goal-live-card ${isExploratory ? 'is-exploratory' : ''}`}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span className="fw-section-label" style={{ margin: 0 }}>
                The goal taking shape
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {isExploratory && (
                  <span className="fw-badge fw-badge-exploratory">
                    <Compass size={11} />
                    Direction for now (Exploratory)
                  </span>
                )}
                {goal.statementConfirmed ? (
                  <span className="fw-badge fw-badge-confirmed">
                    <Check size={11} />
                    Confirmed wording
                  </span>
                ) : (
                  <span className="fw-badge fw-badge-unconfirmed">Unconfirmed draft</span>
                )}
              </div>
            </div>

            <textarea
              id="live-goal-statement"
              className="fw-goal-statement-input"
              rows={2}
              placeholder="Write your goal in plain human language, or choose an interpretation below…"
              value={goal.statement}
              onChange={(e) => patchGoal((prev) => ({ ...prev, statement: e.target.value, statementConfirmed: false }))}
              aria-label="Live editable goal statement"
            />

            {/* Visibly Unconfirmed Suggested Wording */}
            {goal.suggestedStatement && !goal.suggestedStatement.confirmed && (
              <div className="fw-suggestion-box" style={{ marginTop: 10, marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  <span className="fw-badge fw-badge-unconfirmed">
                    Unconfirmed suggestion · {goal.suggestedStatement.source === 'ai' ? 'Live AI' : 'Editorial guide'}
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    Requires your confirmation
                  </span>
                </div>
                <p style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)', fontSize: 16.5, color: 'var(--ink-primary)' }}>
                  “{goal.suggestedStatement.value}”
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    id="btn-accept-suggested-statement"
                    type="button"
                    className="fw-btn fw-btn-sm fw-btn-sage"
                    onClick={() =>
                      patchGoal((prev) => ({
                        ...prev,
                        statement: prev.suggestedStatement?.value || prev.statement,
                        statementConfirmed: true,
                        suggestedStatement: null,
                      }))
                    }
                  >
                    <Check size={14} />
                    Accept & confirm
                  </button>
                  <button
                    type="button"
                    className="fw-btn fw-btn-sm"
                    onClick={() =>
                      patchGoal((prev) => ({
                        ...prev,
                        statement: prev.suggestedStatement?.value || prev.statement,
                        statementConfirmed: false,
                        suggestedStatement: null,
                      }))
                    }
                  >
                    Copy to edit
                  </button>
                  <button
                    type="button"
                    className="fw-btn fw-btn-sm fw-btn-ghost"
                    onClick={() => patchGoal((prev) => ({ ...prev, suggestedStatement: null }))}
                  >
                    <X size={14} />
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                paddingTop: 10,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13, color: 'var(--ink-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Calendar size={14} />
                  {goal.startPeriod} →{' '}
                  <strong>{goal.targetPeriod || (isExploratory ? 'Direction for now' : 'Undecided')}</strong>
                </span>
                {goal.targetDate && (
                  <span>
                    Target date: <strong>{goal.targetDate}</strong>{' '}
                    {!goal.targetDateConfirmed && <span className="fw-badge fw-badge-unconfirmed">Unconfirmed</span>}
                  </span>
                )}
              </div>

              {goal.statement && !goal.statementConfirmed && (
                <button
                  id="btn-confirm-statement"
                  type="button"
                  className="fw-btn fw-btn-sm fw-btn-sage"
                  onClick={() => patchGoal((prev) => ({ ...prev, statementConfirmed: true }))}
                >
                  <Check size={14} />
                  Confirm this wording
                </button>
              )}
            </div>
          </div>

          {/* PART 2: ONE USEFUL INTERACTION AT A TIME */}
          <div className="fw-card">
            <div className="fw-stepper-tabs" role="tablist" aria-label="Goal shaping interactions">
              {[
                { id: 'interpretation', label: '1. Interpretation' },
                { id: 'wording', label: '2. Baseline & Outcome' },
                { id: 'timeline', label: '3. Timeline & Mode' },
                { id: 'signals', label: '4. Progress Signals' },
                { id: 'constraints', label: '5. Constraints & Notes' },
              ].map((t) => (
                <button
                  key={t.id}
                  id={`concrete-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={step === t.id}
                  className={`fw-stepper-tab ${step === t.id ? 'is-active' : ''}`}
                  onClick={() => setStep(t.id as ConcreteStep)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {step === 'interpretation' && (
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: '0 0 6px' }}>
                  What version of “{goal.title}” do you actually mean?
                </h2>
                <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                  Original aspiration: <em>“{goal.originalAspiration}”</em>. Picking a direction proposes tentative
                  wording above—you always decide whether to accept or rewrite it.
                </p>

                {availableInterpretations.length > 0 ? (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {availableInterpretations.map((interp) => {
                      const selected = goal.selectedInterpretationId === interp.id;
                      return (
                        <button
                          key={interp.id}
                          id={`interp-${interp.id}`}
                          type="button"
                          className={`fw-interp-card ${selected ? 'is-selected' : ''}`}
                          onClick={() => handleSelectInterpretation(interp)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <strong style={{ fontSize: 15 }}>{interp.label}</strong>
                            <span className={`fw-badge ${interp.mode === 'exploratory' ? 'fw-badge-exploratory' : 'fw-badge-neutral'}`}>
                              {interp.mode === 'exploratory' ? 'Exploratory direction' : 'Specific outcome'}
                            </span>
                          </div>
                          <span style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{interp.summary}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ padding: 16, background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                    <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                      Write your own wording directly above, or surface three distinct interpretations to compare.
                    </p>
                    <button
                      id="btn-assist-interpret"
                      type="button"
                      className="fw-btn fw-btn-sm"
                      disabled={assistBusy}
                      onClick={handleRunInterpretAssist}
                    >
                      <Sparkles size={14} />
                      {assistBusy ? 'Interpreting…' : 'Surface 3 possible interpretations'}
                    </button>
                  </div>
                )}

                {/* Multi-area lenses */}
                <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-hairline)' }}>
                  <p className="fw-section-label">Connected life lenses (a goal can span several)</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {allAreas.map((a) => {
                      const active = goal.areaIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          className={`fw-chip ${active ? 'is-active' : ''}`}
                          style={{ fontSize: 12, padding: '4px 10px' }}
                          onClick={() => toggleArea(a.id)}
                        >
                          {a.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 'wording' && (
              <div style={{ display: 'grid', gap: 14 }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: '0 0 6px' }}>
                    Current situation, personal reason & desired difference
                  </h2>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>
                    Distinguish outcomes you can influence from actions you directly control.
                  </p>
                </div>

                <div>
                  <label htmlFor="baseline-input" className="fw-section-label" style={{ display: 'block' }}>
                    Current situation / baseline (honest starting point)
                  </label>
                  <input
                    id="baseline-input"
                    type="text"
                    className="fw-input"
                    placeholder="e.g., Currently exhausted by 6 p.m. on most weekdays…"
                    value={goal.baseline}
                    onChange={(e) => patchGoal((prev) => ({ ...prev, baseline: e.target.value }))}
                  />
                </div>

                <div>
                  <label htmlFor="personal-reason-input" className="fw-section-label" style={{ display: 'block' }}>
                    Personal reason (why this matters to you)
                  </label>
                  <input
                    id="personal-reason-input"
                    type="text"
                    className="fw-input"
                    placeholder="e.g., I want to actually enjoy evenings with my kids instead of collapsing…"
                    value={goal.personalReason}
                    onChange={(e) => patchGoal((prev) => ({ ...prev, personalReason: e.target.value }))}
                  />
                </div>

                {inspiration && inspiration.specificityQuestions.length > 0 && (
                  <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md)', padding: 14 }}>
                    <p className="fw-section-label">Clarification prompts</p>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                      {inspiration.specificityQuestions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button id="btn-assist-clarify" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleRunClarify}>
                    <HelpCircle size={14} />
                    {assistBusy ? 'Thinking…' : 'Suggest a clarifying question'}
                  </button>
                  <button id="btn-assist-suggest-wording" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleSuggestWording}>
                    <Sparkles size={14} />
                    Propose wording (unconfirmed)
                  </button>
                </div>

                {clarifyNote && (
                  <div className="fw-suggestion-box">
                    <span className="fw-badge fw-badge-neutral" style={{ marginBottom: 6 }}>
                      {clarifyNote.source.startsWith('ai') ? 'Live AI prompt' : 'Editorial guide prompt'}
                    </span>
                    <p style={{ margin: '0 0 6px', fontWeight: 600, fontSize: 14.5 }}>{clarifyNote.question}</p>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--ink-secondary)' }}>
                      {clarifyNote.prompts.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {step === 'timeline' && (
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: '0 0 6px' }}>
                    When effort begins & target horizon
                  </h2>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>
                    Choose when you actually want to start—not everything has to begin on January 2.
                  </p>
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: isExploratory ? 'var(--accent-ochre-soft)' : 'var(--bg-surface)',
                    border: `1px solid ${isExploratory ? 'var(--accent-ochre)' : 'var(--border-hairline)'}`,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    id="toggle-exploratory-goal"
                    type="checkbox"
                    checked={isExploratory}
                    onChange={(e) =>
                      patchGoal((prev) => ({
                        ...prev,
                        status: e.target.checked ? 'exploratory' : 'focus',
                        targetPeriod: e.target.checked && !prev.targetPeriod ? 'Open / Direction for now' : prev.targetPeriod,
                        horizonConfirmed: e.target.checked ? true : prev.horizonConfirmed,
                      }))
                    }
                    style={{ marginTop: 3 }}
                  />
                  <div>
                    <strong style={{ fontSize: 14 }}>Keep this as a direction for now</strong>
                    <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                      Marks this explicitly as an exploratory intention rather than a finalized target.
                    </div>
                  </div>
                </label>

                <div>
                  <p className="fw-section-label">When does effort begin?</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {START_PERIOD_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`fw-chip ${goal.startPeriod === opt ? 'is-active' : ''}`}
                        onClick={() => patchGoal((prev) => ({ ...prev, startPeriod: opt }))}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="fw-section-label">Target period / horizon</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {TARGET_PERIOD_OPTIONS.map((opt) => {
                      const active = goal.targetPeriod === opt && goal.horizonConfirmed;
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`fw-chip ${active ? 'is-active' : ''}`}
                          onClick={() =>
                            patchGoal((prev) => ({
                              ...prev,
                              targetPeriod: opt,
                              horizonConfirmed: true,
                              suggestedHorizon: null,
                              status: opt.includes('Direction') ? 'exploratory' : prev.status,
                            }))
                          }
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="target-date-input" className="fw-section-label" style={{ display: 'block' }}>
                    Optional specific date (unconfirmed until accepted)
                  </label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      id="target-date-input"
                      type="date"
                      className="fw-input"
                      style={{ maxWidth: 210 }}
                      value={goal.targetDate}
                      onChange={(e) => patchGoal((prev) => ({ ...prev, targetDate: e.target.value, targetDateConfirmed: false }))}
                    />
                    {goal.targetDate && !goal.targetDateConfirmed && (
                      <button
                        type="button"
                        className="fw-btn fw-btn-sm fw-btn-sage"
                        onClick={() => patchGoal((prev) => ({ ...prev, targetDateConfirmed: true }))}
                      >
                        <Check size={14} />
                        Confirm date
                      </button>
                    )}
                    {goal.targetDate && goal.targetDateConfirmed && (
                      <span className="fw-badge fw-badge-confirmed">Date confirmed</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {step === 'signals' && (
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: '0 0 6px' }}>
                  What observable evidence would tell you this is working?
                </h2>
                <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-secondary)' }}>
                  You own the definition of success. Pick 1–3 concrete or qualitative progress signals—or write your own.
                </p>

                {inspiration && (
                  <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
                    {inspiration.progressSignals.map((sig) => {
                      const active = goal.progressSignals.includes(sig);
                      return (
                        <button
                          key={sig}
                          type="button"
                          className={`fw-interp-card ${active ? 'is-selected' : ''}`}
                          style={{ padding: '11px 14px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                          onClick={() => patchGoal((prev) => ({ ...prev, progressSignals: toggleItem(prev.progressSignals, sig) }))}
                        >
                          <span style={{ fontSize: 13.5 }}>{sig}</span>
                          {active && <Check size={15} style={{ color: 'var(--brand-aubergine)', flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="fw-input"
                    placeholder="Add your own progress signal…"
                    value={newSignal}
                    onChange={(e) => setNewSignal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newSignal.trim()) {
                        e.preventDefault();
                        patchGoal((prev) => ({ ...prev, progressSignals: [...prev.progressSignals, newSignal.trim()] }));
                        setNewSignal('');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="fw-btn"
                    onClick={() => {
                      if (!newSignal.trim()) return;
                      patchGoal((prev) => ({ ...prev, progressSignals: [...prev.progressSignals, newSignal.trim()] }));
                      setNewSignal('');
                    }}
                  >
                    <Plus size={15} />
                    Add
                  </button>
                </div>

                {goal.progressSignals.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                    {goal.progressSignals.map((sig) => (
                      <span key={sig} className="fw-badge fw-badge-confirmed" style={{ padding: '5px 10px' }}>
                        {sig}
                        <button
                          type="button"
                          style={{ border: 'none', background: 'transparent', padding: 0, marginLeft: 4, display: 'inline-flex' }}
                          onClick={() => patchGoal((prev) => ({ ...prev, progressSignals: prev.progressSignals.filter((s) => s !== sig) }))}
                          aria-label={`Remove ${sig}`}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 'constraints' && (
              <div style={{ display: 'grid', gap: 14 }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: '0 0 6px' }}>
                    Constraints, boundaries & what remains uncertain
                  </h2>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>
                    Naming real limits upfront (e.g., “Avoid weight-focused tracking” or “Busy travel in March”) keeps
                    your plan humane.
                  </p>
                </div>

                {inspiration && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {inspiration.constraintsAndTradeoffs.map((c) => {
                      const active = goal.constraints.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          className={`fw-interp-card ${active ? 'is-selected' : ''}`}
                          style={{ padding: '11px 14px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                          onClick={() => patchGoal((prev) => ({ ...prev, constraints: toggleItem(prev.constraints, c) }))}
                        >
                          <span style={{ fontSize: 13.5 }}>{c}</span>
                          {active && <Check size={15} style={{ color: 'var(--brand-aubergine)', flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="fw-input"
                    placeholder="Add a constraint, dependency, or boundary…"
                    value={newConstraint}
                    onChange={(e) => setNewConstraint(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newConstraint.trim()) {
                        e.preventDefault();
                        patchGoal((prev) => ({ ...prev, constraints: [...prev.constraints, newConstraint.trim()] }));
                        setNewConstraint('');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="fw-btn"
                    onClick={() => {
                      if (!newConstraint.trim()) return;
                      patchGoal((prev) => ({ ...prev, constraints: [...prev.constraints, newConstraint.trim()] }));
                      setNewConstraint('');
                    }}
                  >
                    <Plus size={15} />
                    Add
                  </button>
                </div>

                {goal.constraints.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {goal.constraints.map((c) => (
                      <span key={c} className="fw-badge fw-badge-neutral" style={{ padding: '5px 10px' }}>
                        {c}
                        <button
                          type="button"
                          style={{ border: 'none', background: 'transparent', padding: 0, marginLeft: 4, display: 'inline-flex' }}
                          onClick={() => patchGoal((prev) => ({ ...prev, constraints: prev.constraints.filter((x) => x !== c) }))}
                          aria-label={`Remove ${c}`}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div>
                  <label htmlFor="uncertainties-input" className="fw-section-label" style={{ display: 'block' }}>
                    What still feels uncertain? (Optional)
                  </label>
                  <input
                    id="uncertainties-input"
                    type="text"
                    className="fw-input"
                    placeholder="e.g., Not yet sure whether mornings or evenings will work better…"
                    value={goal.uncertainties}
                    onChange={(e) => patchGoal((prev) => ({ ...prev, uncertainties: e.target.value }))}
                  />
                </div>

                <div>
                  <label htmlFor="private-notes-input" className="fw-section-label" style={{ display: 'block' }}>
                    Private reflection notes (excluded from PDF by default)
                  </label>
                  <textarea
                    id="private-notes-input"
                    className="fw-textarea"
                    style={{ minHeight: 64 }}
                    placeholder="Anything candid you want to remember privately…"
                    value={goal.notes}
                    onChange={(e) => patchGoal((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 22,
                paddingTop: 14,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                className="fw-btn fw-btn-sm"
                disabled={currentStepIdx === 0}
                onClick={() => setStep(stepsOrder[currentStepIdx - 1])}
              >
                Previous prompt
              </button>
              {currentStepIdx < stepsOrder.length - 1 ? (
                <button
                  id="btn-concrete-next-step"
                  type="button"
                  className="fw-btn fw-btn-sm fw-btn-primary"
                  onClick={() => setStep(stepsOrder[currentStepIdx + 1])}
                >
                  Next prompt
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button type="button" className="fw-btn fw-btn-sm fw-btn-sage" onClick={onContinue}>
                  Recognize patterns
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* PART 3: VISUAL ACCOUNT OF WHAT REMAINS UNRESOLVED */}
        <aside className="fw-resolution-panel" aria-label="What remains unresolved">
          <p className="fw-section-label">What remains unresolved</p>
          <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            Click any item to refine it. Keeping a goal as a direction for now is always valid.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {resolutionItems.map((item) => (
              <div
                key={item.step}
                className="fw-resolution-item"
                role="button"
                tabIndex={0}
                onClick={() => setStep(item.step)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setStep(item.step);
                }}
              >
                <span className={`fw-resolution-dot is-${item.status}`} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-primary)' }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <div className="fw-stage-footer">
        <button type="button" className="fw-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Discover possibilities
        </button>
        <button id="btn-concrete-continue" type="button" className="fw-btn fw-btn-primary" onClick={onContinue}>
          Recognize patterns
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
