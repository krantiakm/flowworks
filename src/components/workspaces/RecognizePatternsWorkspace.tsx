import { useState } from 'react';
import { ArrowLeft, ArrowRight, Link2, Plus, Sparkles } from 'lucide-react';
import { PATTERN_PROMPTS } from '../../content/patterns';
import { getActiveGoal } from '../../services/storage';
import type {
  GoalPatternLink,
  ParticipantRecord,
  PatternEntry,
  PatternPrompt,
  PatternReaction,
  PatternRelationType,
} from '../../types/flowworks';

const CATEGORIES: Array<'All' | PatternPrompt['category']> = [
  'All',
  'Starting & Finishing',
  'Energy & Rhythm',
  'Structure & Freedom',
  'Attention & Standards',
  'People & Environment',
];

const RELATION_OPTIONS: Array<{ value: PatternRelationType; label: string }> = [
  { value: 'supporting', label: 'Supporting' },
  { value: 'friction', label: 'Creating friction' },
  { value: 'both', label: 'Doing both' },
  { value: 'uncertain', label: 'Not yet understood' },
];

interface RecognizePatternsWorkspaceProps {
  record: ParticipantRecord;
  onUpdatePattern: (patternId: string, updater: (prev: PatternEntry | undefined) => PatternEntry | null) => void;
  onUpsertGoalPatternLink: (
    goalId: string,
    patternId: string,
    updater: (prev: GoalPatternLink | undefined) => GoalPatternLink | null,
  ) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function RecognizePatternsWorkspace({
  record,
  onUpdatePattern,
  onUpsertGoalPatternLink,
  onBack,
  onContinue,
}: RecognizePatternsWorkspaceProps) {
  const activeGoal = getActiveGoal(record);
  const [category, setCategory] = useState<'All' | PatternPrompt['category']>('All');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customWhen, setCustomWhen] = useState('');
  const [customGives, setCustomGives] = useState('');
  const [customCosts, setCustomCosts] = useState('');

  const customPatterns: PatternPrompt[] = Object.values(record.patterns)
    .filter((p) => p.isCustom)
    .map((p) => ({
      id: p.patternId,
      title: p.customTitle || 'Personal observation',
      category: 'Personal Observation',
      summary: p.customSummary || p.personalExample || 'Personal contextual observation.',
      whereItHelps: p.whatItGives || 'Context-dependent strength.',
      whereItCreatesFriction: p.whereItCosts || 'Context-dependent cost.',
      examplePrompt: 'When does this show up in real life?',
      isCustom: true,
      adaptations: {
        use: { label: 'Use the pattern constructively', suggestion: 'Design the goal to ride this pattern instead of fighting it.' },
        surroundings: { label: 'Change the surroundings or support', suggestion: 'Adjust tools, schedule, or bring in a partner or cue.' },
        practise: { label: 'Experiment with a different response', suggestion: 'Try one small alternative move for two weeks and observe.' },
        renegotiate: { label: 'Renegotiate the goal, method or timing', suggestion: 'Adjust scope, cadence, or season so it fits your real week.' },
        defer_release: { label: 'Defer or release the goal', suggestion: 'Honour this for a later chapter or let it go cleanly.' },
      },
    }));

  const allPatterns = [...customPatterns, ...PATTERN_PROMPTS];
  const filtered =
    category === 'All' ? allPatterns : allPatterns.filter((p) => p.category === category);

  const activeGoalLinks = activeGoal
    ? record.goalPatternLinks.filter((l) => l.goalId === activeGoal.id)
    : [];

  const handleAddCustomPattern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const pid = `custom-pat-${Date.now().toString(36)}`;
    onUpdatePattern(pid, () => ({
      patternId: pid,
      reaction: 'resonates',
      personalExample: customWhen.trim(),
      whenItHappens: customWhen.trim(),
      whatItGives: customGives.trim(),
      whereItCosts: customCosts.trim(),
      confirmedByUser: true,
      isCustom: true,
      customTitle: customTitle.trim(),
      customSummary: customWhen.trim() || 'Personal contextual observation.',
    }));
    if (activeGoal) {
      onUpsertGoalPatternLink(activeGoal.id, pid, () => ({
        id: `link-${activeGoal.id}-${pid}`,
        goalId: activeGoal.id,
        patternId: pid,
        relationType: 'both',
        participantExplanation: '',
        chosenStance: null,
        chosenAdaptationNote: '',
        confirmedByUser: true,
      }));
    }
    setCustomTitle('');
    setCustomWhen('');
    setCustomGives('');
    setCustomCosts('');
    setShowCustomForm(false);
  };

  const setReaction = (patternId: string, reaction: PatternReaction) => {
    onUpdatePattern(patternId, (prev) => {
      if (prev && prev.reaction === reaction) return null;
      return {
        patternId,
        reaction,
        personalExample: prev?.personalExample || '',
        whenItHappens: prev?.whenItHappens || '',
        whatItGives: prev?.whatItGives || '',
        whereItCosts: prev?.whereItCosts || '',
        confirmedByUser: true,
        isCustom: prev?.isCustom,
        customTitle: prev?.customTitle,
        customSummary: prev?.customSummary,
      };
    });
    if (activeGoal && reaction === 'resonates') {
      onUpsertGoalPatternLink(activeGoal.id, patternId, (prev) =>
        prev || {
          id: `link-${activeGoal.id}-${patternId}`,
          goalId: activeGoal.id,
          patternId,
          relationType: 'both',
          participantExplanation: '',
          chosenStance: null,
          chosenAdaptationNote: '',
          confirmedByUser: true,
        },
      );
    } else if (activeGoal && reaction === 'not_me') {
      onUpsertGoalPatternLink(activeGoal.id, patternId, () => null);
    }
  };

  return (
    <section aria-labelledby="ws-patterns-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Sparkles size={14} />
          Workspace 4 of 6 · Recognize patterns
        </div>
        <h1 id="ws-patterns-title" className="fw-title">
          Patterns are contextual—not permanent character labels
        </h1>
        <p className="fw-subtitle">
          Every pattern gives you something in one context and creates a cost in another. Capture both{' '}
          <strong>supporting</strong> patterns and <strong>friction</strong> patterns for{' '}
          <strong>{activeGoal?.title || 'your active goal'}</strong>.
        </p>
      </div>

      {/* Add Personal Pattern */}
      <div className="fw-card" style={{ marginBottom: 18, background: 'var(--bg-surface)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Notice a pattern of your own?</div>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              Write a neutral, revisable observation—e.g. “When a task is ambiguous, I postpone starting. Defining the
              first small step helps.”
            </div>
          </div>
          <button
            id="btn-toggle-custom-pattern"
            type="button"
            className="fw-btn fw-btn-sm"
            onClick={() => setShowCustomForm((v) => !v)}
          >
            <Plus size={14} />
            {showCustomForm ? 'Close' : 'Add personal pattern'}
          </button>
        </div>

        {showCustomForm && (
          <form onSubmit={handleAddCustomPattern} style={{ marginTop: 14, display: 'grid', gap: 10 }}>
            <input
              type="text"
              className="fw-input"
              placeholder="Observation (e.g., When a task is ambiguous, I postpone starting)"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              required
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
              <input
                type="text"
                className="fw-input"
                style={{ fontSize: 13 }}
                placeholder="1. When does it happen?"
                value={customWhen}
                onChange={(e) => setCustomWhen(e.target.value)}
              />
              <input
                type="text"
                className="fw-input"
                style={{ fontSize: 13 }}
                placeholder="2. What does it give you?"
                value={customGives}
                onChange={(e) => setCustomGives(e.target.value)}
              />
              <input
                type="text"
                className="fw-input"
                style={{ fontSize: 13 }}
                placeholder="3. Where does it create a cost?"
                value={customCosts}
                onChange={(e) => setCustomCosts(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="fw-btn fw-btn-sm fw-btn-primary">
                Save & connect to goal
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="fw-filter-bar" role="tablist" aria-label="Filter pattern categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`fw-chip ${category === cat ? 'is-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="fw-patterns-grid">
        {filtered.map((pat) => {
          const entry = record.patterns[pat.id];
          const link = activeGoal
            ? record.goalPatternLinks.find((l) => l.goalId === activeGoal.id && l.patternId === pat.id)
            : undefined;

          return (
            <article
              key={pat.id}
              className={`fw-card fw-card-interactive fw-pattern-card ${link ? 'is-connected' : ''}`}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="fw-section-label" style={{ margin: 0 }}>{pat.category}</span>
                  {link && (
                    <span className="fw-badge fw-badge-slate">
                      <Link2 size={11} />
                      {link.relationType}
                    </span>
                  )}
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 500, margin: '0 0 6px' }}>
                  {pat.title}
                </h2>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)' }}>{pat.summary}</p>
              </div>

              <div className="fw-dual-box">
                <div className="fw-helps-box">
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', color: 'var(--brand-teal)', marginBottom: 3 }}>
                    What it may give
                  </div>
                  {pat.whereItHelps}
                </div>
                <div className="fw-friction-box" style={{ background: 'var(--brand-copper-soft)' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', color: 'var(--brand-copper)', marginBottom: 3 }}>
                    Where it may cost
                  </div>
                  {pat.whereItCreatesFriction}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {(
                  [
                    { val: 'resonates', label: 'Resonates' },
                    { val: 'sometimes', label: 'Sometimes' },
                    { val: 'not_me', label: 'Not me' },
                  ] as const
                ).map((opt) => {
                  const active = entry?.reaction === opt.val;
                  return (
                    <button
                      key={opt.val}
                      id={`pattern-${pat.id}-${opt.val}`}
                      type="button"
                      className={`fw-intent-btn ${
                        active
                          ? opt.val === 'resonates'
                            ? 'is-improve'
                            : opt.val === 'sometimes'
                              ? 'is-explore'
                              : 'is-keep'
                          : ''
                      }`}
                      onClick={() => setReaction(pat.id, opt.val)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {entry && entry.reaction !== 'not_me' && (
                <div style={{ display: 'grid', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}>
                  <input
                    type="text"
                    className="fw-input"
                    style={{ fontSize: 12.5, padding: '7px 10px' }}
                    placeholder={pat.examplePrompt}
                    value={entry.personalExample}
                    onChange={(e) =>
                      onUpdatePattern(pat.id, (prev) =>
                        prev ? { ...prev, personalExample: e.target.value, whenItHappens: e.target.value } : null,
                      )
                    }
                    aria-label={`Personal example for ${pat.title}`}
                  />

                  {activeGoal && (
                    <>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(link)}
                          onChange={(e) =>
                            onUpsertGoalPatternLink(activeGoal.id, pat.id, (prev) =>
                              e.target.checked
                                ? prev || {
                                    id: `link-${activeGoal.id}-${pat.id}`,
                                    goalId: activeGoal.id,
                                    patternId: pat.id,
                                    relationType: 'both',
                                    participantExplanation: '',
                                    chosenStance: null,
                                    chosenAdaptationNote: '',
                                    confirmedByUser: true,
                                  }
                                : null,
                            )
                          }
                        />
                        <span>Relates to “{activeGoal.title}”</span>
                      </label>

                      {link && (
                        <div style={{ display: 'grid', gap: 6 }}>
                          <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                            How does it relate to this goal?
                          </span>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                            {RELATION_OPTIONS.map((rel) => (
                              <button
                                key={rel.value}
                                type="button"
                                className={`fw-intent-btn ${link.relationType === rel.value ? 'is-improve' : ''}`}
                                style={{ fontSize: 11.5, padding: '5px 6px' }}
                                onClick={() =>
                                  onUpsertGoalPatternLink(activeGoal.id, pat.id, (prev) =>
                                    prev ? { ...prev, relationType: rel.value } : null,
                                  )
                                }
                              >
                                {rel.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="fw-stage-footer">
        <button type="button" className="fw-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Make concrete
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
            {activeGoalLinks.length} {activeGoalLinks.length === 1 ? 'pattern' : 'patterns'} linked to active goal
          </span>
          <button id="btn-patterns-continue" type="button" className="fw-btn fw-btn-primary" onClick={onContinue}>
            Find an approach
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
