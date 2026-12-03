import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Plus, Search, Sparkles } from 'lucide-react';
import { GOAL_INSPIRATIONS } from '../../content/goalInspirations';
import { getAllAreas } from '../../services/storage';
import type { GoalInspiration, ParticipantRecord } from '../../types/flowworks';

interface DiscoverPossibilitiesWorkspaceProps {
  record: ParticipantRecord;
  onAddInspirationGoal: (inspiration: GoalInspiration, personalReason: string, makeActive: boolean) => void;
  onAddCustomGoal: (areaIds: string[], title: string, personalReason: string, makeActive: boolean) => void;
  onSelectGoal: (goalId: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function DiscoverPossibilitiesWorkspace({
  record,
  onAddInspirationGoal,
  onAddCustomGoal,
  onSelectGoal,
  onBack,
  onContinue,
}: DiscoverPossibilitiesWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const activeFocusAreaIds = Object.entries(record.lifeAreaIntentions)
    .filter(([, v]) => v.intention === 'improve' || v.intention === 'explore' || v.intention === 'keep')
    .map(([id]) => id);

  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>(
    activeFocusAreaIds.length > 0 ? 'my-areas' : 'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [reasonDrafts, setReasonDrafts] = useState<Record<string, string>>({});
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customAreaId, setCustomAreaId] = useState(activeFocusAreaIds[0] || allAreas[0].id);
  const [customReason, setCustomReason] = useState('');

  const filteredInspirations = useMemo(() => {
    let list = GOAL_INSPIRATIONS;
    if (selectedAreaFilter === 'my-areas' && activeFocusAreaIds.length > 0) {
      list = list.filter((g) => activeFocusAreaIds.includes(g.areaId));
    } else if (selectedAreaFilter !== 'all' && selectedAreaFilter !== 'my-areas') {
      list = list.filter((g) => g.areaId === selectedAreaFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.roughPrompt.toLowerCase().includes(q) ||
          g.interpretations.some((i) => i.label.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [selectedAreaFilter, activeFocusAreaIds, searchQuery]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustomGoal([customAreaId], customTitle.trim(), customReason.trim(), true);
    setCustomTitle('');
    setCustomReason('');
    setShowCustomForm(false);
    onContinue();
  };

  return (
    <section aria-labelledby="ws-discover-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Sparkles size={14} />
          Workspace 2 of 6 · Discover possibilities
        </div>
        <h1 id="ws-discover-title" className="fw-title">
          Browse examples, reinterpret them, or bring your own
        </h1>
        <p className="fw-subtitle">
          These 80 curated cards are <strong>possibilities and examples</strong> covering ambition, maintenance,
          recovery, enjoyment and contribution—never compulsory choices. Collect what resonates and pick one goal to
          shape first.
        </p>
      </div>

      {/* Custom Aspiration Composer */}
      <div className="fw-card" style={{ marginBottom: 20, background: 'var(--bg-surface)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>Start from your own rough words</div>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              Even a vague aspiration (“I should get fitter” or “I want to finish a project”) is a great starting point.
            </div>
          </div>
          <button
            id="btn-toggle-custom-goal"
            type="button"
            className="fw-btn fw-btn-sm"
            onClick={() => setShowCustomForm((v) => !v)}
          >
            <Plus size={14} />
            {showCustomForm ? 'Close' : 'Add my own aspiration'}
          </button>
        </div>

        {showCustomForm && (
          <form onSubmit={handleCustomSubmit} style={{ marginTop: 14, display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 12 }}>
              <div>
                <label htmlFor="custom-goal-title" className="fw-section-label" style={{ display: 'block' }}>
                  Rough aspiration
                </label>
                <input
                  id="custom-goal-title"
                  type="text"
                  className="fw-input"
                  placeholder="e.g., Have enough energy after work, or write a small book"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="custom-goal-area" className="fw-section-label" style={{ display: 'block' }}>
                  Primary life lens
                </label>
                <select
                  id="custom-goal-area"
                  className="fw-select"
                  value={customAreaId}
                  onChange={(e) => setCustomAreaId(e.target.value)}
                >
                  {allAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="custom-goal-reason" className="fw-section-label" style={{ display: 'block' }}>
                Why does this matter right now? (Optional)
              </label>
              <input
                id="custom-goal-reason"
                type="text"
                className="fw-input"
                placeholder="What would feel noticeably better if this were true?"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="fw-btn fw-btn-primary">
                Add & shape this goal
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Search + Area Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 14 }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
          />
          <input
            id="search-inspirations"
            type="text"
            className="fw-input"
            style={{ paddingLeft: 36, fontSize: 13.5 }}
            placeholder="Search possibilities (e.g., energy, children, guitar, language)…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
          {filteredInspirations.length} of {GOAL_INSPIRATIONS.length} examples
        </span>
      </div>

      <div className="fw-filter-bar" role="tablist" aria-label="Filter possibilities by life lens">
        {activeFocusAreaIds.length > 0 && (
          <button
            type="button"
            className={`fw-chip ${selectedAreaFilter === 'my-areas' ? 'is-active' : ''}`}
            onClick={() => setSelectedAreaFilter('my-areas')}
          >
            My lenses ({activeFocusAreaIds.length})
          </button>
        )}
        <button
          type="button"
          className={`fw-chip ${selectedAreaFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setSelectedAreaFilter('all')}
        >
          All 8 lenses
        </button>
        {allAreas.map((area) => (
          <button
            key={area.id}
            type="button"
            className={`fw-chip ${selectedAreaFilter === area.id ? 'is-active' : ''}`}
            onClick={() => setSelectedAreaFilter(area.id)}
          >
            {area.name.split(' and ')[0]}
          </button>
        ))}
      </div>

      {/* Inspirations Gallery */}
      <div className="fw-inspirations-grid">
        {filteredInspirations.map((insp) => {
          const area = allAreas.find((a) => a.id === insp.areaId);
          const existingGoal = record.goals.find((g) => g.inspirationId === insp.id);
          const isActive = existingGoal && record.activeGoalId === existingGoal.id;

          return (
            <article key={insp.id} className="fw-card fw-card-interactive fw-inspiration-card">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10.5,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: area?.accentHex || 'var(--ink-muted)',
                    }}
                  >
                    {area?.name}
                  </span>
                  <span className="fw-badge fw-badge-neutral" style={{ fontSize: 10 }}>
                    {isActive ? 'Active goal' : 'Example'}
                  </span>
                </div>

                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 500, margin: '0 0 6px' }}>
                  {insp.title}
                </h2>
                <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-secondary)', fontStyle: 'italic' }}>
                  “{insp.roughPrompt}”
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                    Possible interpretations:
                  </span>
                  {insp.interpretations.map((interp) => (
                    <div
                      key={interp.id}
                      style={{ fontSize: 12.5, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: interp.mode === 'exploratory' ? 'var(--brand-copper)' : 'var(--brand-aubergine)',
                          flexShrink: 0,
                        }}
                      />
                      <span>{interp.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {!existingGoal && (
                  <input
                    type="text"
                    className="fw-input"
                    style={{ fontSize: 12.5, padding: '7px 10px', marginBottom: 10 }}
                    placeholder="Personal reason (optional)…"
                    value={reasonDrafts[insp.id] || ''}
                    onChange={(e) => setReasonDrafts((prev) => ({ ...prev, [insp.id]: e.target.value }))}
                  />
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  {existingGoal ? (
                    <button
                      id={`shape-insp-${insp.id}`}
                      type="button"
                      className={`fw-btn fw-btn-sm ${isActive ? 'fw-btn-primary' : ''}`}
                      style={{ flex: 1 }}
                      onClick={() => {
                        onSelectGoal(existingGoal.id);
                        onContinue();
                      }}
                    >
                      <BookmarkCheck size={14} />
                      {isActive ? 'Continue shaping →' : 'Open & shape'}
                    </button>
                  ) : (
                    <>
                      <button
                        id={`collect-insp-${insp.id}`}
                        type="button"
                        className="fw-btn fw-btn-sm"
                        onClick={() => onAddInspirationGoal(insp, reasonDrafts[insp.id] || '', false)}
                        title="Add to your canvas without leaving the gallery"
                      >
                        <Bookmark size={14} />
                        Collect
                      </button>
                      <button
                        id={`choose-insp-${insp.id}`}
                        type="button"
                        className="fw-btn fw-btn-sm fw-btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => {
                          onAddInspirationGoal(insp, reasonDrafts[insp.id] || '', true);
                          onContinue();
                        }}
                      >
                        Shape this goal
                        <ArrowRight size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="fw-stage-footer">
        <button type="button" className="fw-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Explore life
        </button>
        <button
          id="btn-discover-continue"
          type="button"
          className="fw-btn fw-btn-primary"
          disabled={record.goals.length === 0}
          onClick={onContinue}
        >
          Make a goal concrete
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
