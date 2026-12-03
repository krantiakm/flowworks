import { useState } from 'react';
import {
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
import { getGoalImage } from '../../content/media';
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
  onContinue: () => void;
  onJumpToDiscover: () => void;
}

export function MakeConcreteWorkspace({
  record,
  onUpdateGoal,
  onSelectGoal,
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
      <section className="fw-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
        <p className="fw-section-label">Step 3 · Shape your goal</p>
        <h1 className="fw-title" style={{ fontSize: 28 }}>
          Pick an idea first
        </h1>
        <p className="fw-subtitle" style={{ margin: '0 auto 20px', maxWidth: 460 }}>
          Choose one curated example or type your own rough aspiration in Step 2, and we will turn it into a clear,
          humane goal here.
        </p>
        <button type="button" className="fw-btn fw-btn-primary" onClick={onJumpToDiscover}>
          Browse ideas <ArrowRight size={15} />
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
      }));
    } finally {
      setAssistBusy(false);
    }
  };

  const toggleItem = (list: string[], item: string): string[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const resolutionChips: Array<{
    step: ConcreteStep;
    label: string;
    status: 'confirmed' | 'suggested' | 'exploratory' | 'open';
  }> = [
    { step: 'interpretation', label: '1. Direction', status: goal.selectedInterpretationLabel ? 'confirmed' : 'open' },
    {
      step: 'wording',
      label: '2. Words & Why',
      status: goal.statementConfirmed ? 'confirmed' : goal.suggestedStatement || goal.statement ? 'suggested' : 'open',
    },
    {
      step: 'timeline',
      label: '3. Timeline',
      status: isExploratory ? 'exploratory' : goal.horizonConfirmed ? 'confirmed' : 'open',
    },
    { step: 'signals', label: '4. Signals', status: goal.progressSignals.length > 0 ? 'confirmed' : 'open' },
    {
      step: 'constraints',
      label: '5. Boundaries',
      status: goal.constraints.length > 0 || goal.uncertainties ? 'confirmed' : 'open',
    },
  ];

  const stepsOrder: ConcreteStep[] = ['interpretation', 'wording', 'timeline', 'signals', 'constraints'];
  const currentStepIdx = stepsOrder.indexOf(step);

  return (
    <section aria-labelledby="ws-concrete-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Target size={13} />
          Step 3 · Shape your goal
        </div>
        <h1 id="ws-concrete-title" className="fw-title">
          Make it concrete—in your own words
        </h1>
        {record.goals.length > 1 && (
          <div className="fw-filter-bar" style={{ marginTop: 12, marginBottom: 0 }}>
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

      {/* PART 1: VISUAL KEEPSAKE GOAL POSTCARD */}
      <div className="fw-keepsake-card">
        <div className="fw-keepsake-banner">
          <img src={getGoalImage(goal.inspirationId || goal.id, goal.areaIds[0])} alt="" />
          <div className="fw-photo-scrim" />
          <div
            className="fw-photo-overlay"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}
          >
            <div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D4BFE2' }}>
                {allAreas.find((a) => a.id === goal.areaIds[0])?.name || 'Personal focus'}
              </span>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, color: '#fff' }}>
                {goal.title}
              </div>
            </div>
            <div>
              {isExploratory ? (
                <span className="fw-badge fw-badge-exploratory" style={{ background: 'rgba(249,239,233,0.95)' }}>
                  <Compass size={11} /> Direction for now
                </span>
              ) : goal.statementConfirmed ? (
                <span className="fw-badge fw-badge-confirmed" style={{ background: 'rgba(233,243,241,0.95)' }}>
                  <Check size={11} /> Confirmed
                </span>
              ) : (
                <span className="fw-badge fw-badge-unconfirmed" style={{ background: 'rgba(250,243,230,0.96)' }}>
                  Taking shape
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ padding: '18px 22px 20px' }}>
          <textarea
            id="live-goal-statement"
            className="fw-goal-statement-input"
            rows={2}
            placeholder="Tap a direction below or type your goal statement directly here…"
            value={goal.statement}
            onChange={(e) => patchGoal((prev) => ({ ...prev, statement: e.target.value, statementConfirmed: false }))}
            aria-label="Live editable goal statement"
          />

          {/* Visibly Unconfirmed Suggestion */}
          {goal.suggestedStatement && !goal.suggestedStatement.confirmed && (
            <div className="fw-suggestion-box" style={{ marginTop: 10, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                <span className="fw-badge fw-badge-unconfirmed">
                  Suggested wording · unconfirmed
                </span>
              </div>
              <p style={{ margin: '0 0 12px', fontFamily: 'var(--font-serif)', fontSize: 17, color: 'var(--ink-primary)' }}>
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
                  <Check size={14} /> Use & confirm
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
                  Edit first
                </button>
                <button
                  type="button"
                  className="fw-btn fw-btn-sm fw-btn-ghost"
                  onClick={() => patchGoal((prev) => ({ ...prev, suggestedStatement: null }))}
                >
                  <X size={14} /> Dismiss
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-hairline)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              <Calendar size={14} />
              {goal.startPeriod} → <strong>{goal.targetPeriod || (isExploratory ? 'Open direction' : 'Undecided')}</strong>
            </span>
            {goal.statement && !goal.statementConfirmed && (
              <button
                id="btn-confirm-statement"
                type="button"
                className="fw-btn fw-btn-sm fw-btn-sage"
                onClick={() => patchGoal((prev) => ({ ...prev, statementConfirmed: true }))}
              >
                <Check size={14} /> Confirm wording
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PART 2: COMPACT VISUAL RESOLUTION STRIP */}
      <div className="fw-resolution-strip" role="tablist" aria-label="Goal shaping steps">
        {resolutionChips.map((rc) => (
          <button
            key={rc.step}
            id={`concrete-tab-${rc.step}`}
            type="button"
            role="tab"
            aria-selected={step === rc.step}
            className={`fw-resolution-chip ${step === rc.step ? 'is-active' : ''}`}
            onClick={() => setStep(rc.step)}
          >
            <span className={`fw-res-dot is-${rc.status}`} />
            <span>{rc.label}</span>
          </button>
        ))}
      </div>

      {/* PART 3: ONE FOCUSED INTERACTION CARD AT A TIME */}
      <div className="fw-card">
        {step === 'interpretation' && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, margin: '0 0 6px' }}>
              Which version of “{goal.title}” feels truest?
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 14.5, color: 'var(--ink-secondary)' }}>
              Tap the direction that resonates—we will suggest wording above for you to accept or tweak.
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
                        <strong style={{ fontSize: 15.5 }}>{interp.label}</strong>
                        <span className={`fw-badge ${interp.mode === 'exploratory' ? 'fw-badge-exploratory' : 'fw-badge-neutral'}`}>
                          {interp.mode === 'exploratory' ? 'Exploratory' : 'Specific'}
                        </span>
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>{interp.summary}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: 18, background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ margin: '0 0 12px', fontSize: 14.5, color: 'var(--ink-secondary)' }}>
                  Type your own wording directly in the card above—or get three possible angles to compare.
                </p>
                <button id="btn-assist-interpret" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleRunInterpretAssist}>
                  <Sparkles size={14} />
                  {assistBusy ? 'Thinking…' : 'Show 3 possible angles'}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'wording' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, margin: 0 }}>
              Why does this matter to you right now?
            </h2>
            <div>
              <label htmlFor="personal-reason-input" className="fw-section-label" style={{ display: 'block' }}>
                Personal reason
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
            <div>
              <label htmlFor="baseline-input" className="fw-section-label" style={{ display: 'block' }}>
                Where are you starting from today? (Optional)
              </label>
              <input
                id="baseline-input"
                type="text"
                className="fw-input"
                placeholder="e.g., Exhausted by 6 p.m. on most weekdays…"
                value={goal.baseline}
                onChange={(e) => patchGoal((prev) => ({ ...prev, baseline: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button id="btn-assist-clarify" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleRunClarify}>
                <HelpCircle size={14} /> Ask a clarifying prompt
              </button>
              <button id="btn-assist-suggest-wording" type="button" className="fw-btn fw-btn-sm" disabled={assistBusy} onClick={handleSuggestWording}>
                <Sparkles size={14} /> Suggest wording
              </button>
            </div>

            {clarifyNote && (
              <div className="fw-suggestion-box">
                <p style={{ margin: '0 0 6px', fontWeight: 600, fontSize: 14.5 }}>{clarifyNote.question}</p>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>{clarifyNote.prompts[0]}</p>
              </div>
            )}
          </div>
        )}

        {step === 'timeline' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, margin: 0 }}>
              When should this happen?
            </h2>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: isExploratory ? 'var(--brand-copper-soft)' : 'var(--bg-surface)',
                border: `1px solid ${isExploratory ? 'var(--brand-copper)' : 'var(--border-hairline)'}`,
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
                <strong style={{ fontSize: 14.5 }}>Keep this as a direction for now</strong>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  No deadline needed—stay curious and revisit when it feels right.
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
              <p className="fw-section-label">Target horizon</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {TARGET_PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`fw-chip ${goal.targetPeriod === opt && goal.horizonConfirmed ? 'is-active' : ''}`}
                    onClick={() =>
                      patchGoal((prev) => ({
                        ...prev,
                        targetPeriod: opt,
                        horizonConfirmed: true,
                        status: opt.includes('Direction') ? 'exploratory' : prev.status,
                      }))
                    }
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 'signals' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, margin: 0 }}>
              How will you notice it’s working?
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, color: 'var(--ink-secondary)' }}>
              Tap 1–3 signs of real progress—numbers are optional.
            </p>

            {inspiration && (
              <div style={{ display: 'grid', gap: 8 }}>
                {inspiration.progressSignals.map((sig) => {
                  const active = goal.progressSignals.includes(sig);
                  return (
                    <button
                      key={sig}
                      type="button"
                      className={`fw-interp-card ${active ? 'is-selected' : ''}`}
                      style={{ padding: '12px 16px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                      onClick={() => patchGoal((prev) => ({ ...prev, progressSignals: toggleItem(prev.progressSignals, sig) }))}
                    >
                      <span style={{ fontSize: 14 }}>{sig}</span>
                      {active && <Check size={16} style={{ color: 'var(--brand-aubergine)', flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="fw-input"
                placeholder="Add your own sign of progress…"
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
                <Plus size={15} /> Add
              </button>
            </div>
          </div>
        )}

        {step === 'constraints' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, margin: 0 }}>
              Any constraints or boundaries to protect?
            </h2>

            {inspiration && (
              <div style={{ display: 'grid', gap: 8 }}>
                {inspiration.constraintsAndTradeoffs.map((c) => {
                  const active = goal.constraints.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`fw-interp-card ${active ? 'is-selected' : ''}`}
                      style={{ padding: '12px 16px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                      onClick={() => patchGoal((prev) => ({ ...prev, constraints: toggleItem(prev.constraints, c) }))}
                    >
                      <span style={{ fontSize: 14 }}>{c}</span>
                      {active && <Check size={16} style={{ color: 'var(--brand-aubergine)', flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="fw-input"
                placeholder="e.g., Avoid weight-focused tracking, quiet hours after 9 p.m."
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
                <Plus size={15} /> Add
              </button>
            </div>

            <div>
              <label htmlFor="private-notes-input" className="fw-section-label" style={{ display: 'block' }}>
                Private notes (excluded from PDF by default)
              </label>
              <textarea
                id="private-notes-input"
                className="fw-textarea"
                style={{ minHeight: 64 }}
                placeholder="Anything personal you want to remember…"
                value={goal.notes}
                onChange={(e) => patchGoal((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Inner prompt navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--border-hairline)' }}>
          <button
            type="button"
            className="fw-btn fw-btn-sm fw-btn-ghost"
            disabled={currentStepIdx === 0}
            onClick={() => setStep(stepsOrder[currentStepIdx - 1])}
          >
            Previous
          </button>
          {currentStepIdx < stepsOrder.length - 1 ? (
            <button
              id="btn-concrete-next-step"
              type="button"
              className="fw-btn fw-btn-sm fw-btn-primary"
              onClick={() => setStep(stepsOrder[currentStepIdx + 1])}
            >
              Next prompt <ArrowRight size={14} />
            </button>
          ) : (
            <button type="button" className="fw-btn fw-btn-sm fw-btn-sage" onClick={onContinue}>
              Continue to Patterns <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
