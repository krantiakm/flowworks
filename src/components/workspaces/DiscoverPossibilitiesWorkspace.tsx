import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Plus, Search, Sparkles } from 'lucide-react';
import { GOAL_INSPIRATIONS } from '../../content/goalInspirations';
import { getGoalImage } from '../../content/media';
import { getAllAreas } from '../../services/storage';
import type { GoalInspiration, ParticipantRecord } from '../../types/flowworks';

interface DiscoverPossibilitiesWorkspaceProps {
  record: ParticipantRecord;
  onAddInspirationGoal: (inspiration: GoalInspiration, personalReason: string, makeActive: boolean) => void;
  onAddCustomGoal: (areaIds: string[], title: string, personalReason: string, makeActive: boolean) => void;
  onSelectGoal: (goalId: string) => void;
  onContinue: () => void;
}

export function DiscoverPossibilitiesWorkspace({
  record,
  onAddInspirationGoal,
  onAddCustomGoal,
  onSelectGoal,
  onContinue,
}: DiscoverPossibilitiesWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const myAreaIds = Object.entries(record.lifeAreaIntentions)
    .filter(([, v]) => v.intention !== 'later')
    .map(([id]) => id);

  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string>(
    myAreaIds.length > 0 ? 'my-areas' : 'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customAreaId, setCustomAreaId] = useState(myAreaIds[0] || allAreas[0].id);

  const filteredInspirations = useMemo(() => {
    let list = GOAL_INSPIRATIONS;
    if (selectedAreaFilter === 'my-areas' && myAreaIds.length > 0) {
      list = list.filter((g) => myAreaIds.includes(g.areaId));
    } else if (selectedAreaFilter !== 'all' && selectedAreaFilter !== 'my-areas') {
      list = list.filter((g) => g.areaId === selectedAreaFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.roughPrompt.toLowerCase().includes(q),
      );
    }
    return list;
  }, [selectedAreaFilter, myAreaIds, searchQuery]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustomGoal([customAreaId], customTitle.trim(), '', true);
    setCustomTitle('');
    setShowCustomForm(false);
    onContinue();
  };

  return (
    <section aria-labelledby="ws-discover-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Sparkles size={13} />
          Step 2 · Discover ideas
        </div>
        <h1 id="ws-discover-title" className="fw-title">
          What sparks something in you?
        </h1>
        <p className="fw-subtitle">
          Browse examples or start from your own rough words. Tap <strong>Shape this</strong> on one idea to make it
          yours—you can always save others for later.
        </p>
      </div>

      {/* Search + Bring Your Own Pill */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
          />
          <input
            id="search-inspirations"
            type="text"
            className="fw-input"
            style={{ paddingLeft: 40, borderRadius: 'var(--radius-pill)' }}
            placeholder="Search ideas (energy, guitar, friends, language…)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button
          id="btn-toggle-custom-goal"
          type="button"
          className="fw-btn fw-btn-primary"
          onClick={() => setShowCustomForm((v) => !v)}
        >
          <Plus size={16} />
          Write my own
        </button>
      </div>

      {showCustomForm && (
        <form onSubmit={handleCustomSubmit} className="fw-card" style={{ marginBottom: 18, display: 'grid', gap: 12 }}>
          <p className="fw-section-label" style={{ margin: 0 }}>Start from your own rough aspiration</p>
          <input
            id="custom-goal-title"
            type="text"
            className="fw-input"
            placeholder="e.g., I want to learn watercolor, or finish my short film…"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            required
            autoFocus
          />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <select
              className="fw-select"
              style={{ maxWidth: 260 }}
              value={customAreaId}
              onChange={(e) => setCustomAreaId(e.target.value)}
            >
              {allAreas.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            <button type="submit" className="fw-btn fw-btn-primary">
              Shape this goal <ArrowRight size={15} />
            </button>
          </div>
        </form>
      )}

      {/* Horizontal Scrollable Lens Pills */}
      <div className="fw-filter-bar" role="tablist" aria-label="Filter ideas by life lens">
        {myAreaIds.length > 0 && (
          <button
            type="button"
            className={`fw-chip ${selectedAreaFilter === 'my-areas' ? 'is-active' : ''}`}
            onClick={() => setSelectedAreaFilter('my-areas')}
          >
            For you ({myAreaIds.length})
          </button>
        )}
        <button
          type="button"
          className={`fw-chip ${selectedAreaFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setSelectedAreaFilter('all')}
        >
          All ideas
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

      {/* Visual Story Card Grid */}
      <div className="fw-photo-grid">
        {filteredInspirations.map((insp, idx) => {
          const area = allAreas.find((a) => a.id === insp.areaId);
          const existingGoal = record.goals.find((g) => g.inspirationId === insp.id);
          const isActive = existingGoal && record.activeGoalId === existingGoal.id;

          return (
            <article key={insp.id} className={`fw-photo-card ${isActive ? 'is-selected' : ''}`}>
              <div className="fw-photo-media" style={{ aspectRatio: '16 / 8' }}>
                <img src={getGoalImage(insp.id, insp.areaId, idx)} alt="" loading="lazy" />
                <div className="fw-photo-scrim" />
                <div className="fw-photo-overlay" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#F4EFE7' }}>
                    {area?.name}
                  </span>
                  {existingGoal && (
                    <span className="fw-badge fw-badge-confirmed" style={{ fontSize: 10 }}>
                      {isActive ? 'Active' : 'Saved'}
                    </span>
                  )}
                </div>
              </div>

              <div className="fw-photo-body">
                <div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 500, margin: '0 0 6px', lineHeight: 1.25 }}>
                    {insp.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)', fontStyle: 'italic' }}>
                    “{insp.roughPrompt}”
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                  {existingGoal ? (
                    <button
                      id={`shape-insp-${insp.id}`}
                      type="button"
                      className="fw-btn fw-btn-sm fw-btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => {
                        onSelectGoal(existingGoal.id);
                        onContinue();
                      }}
                    >
                      <BookmarkCheck size={15} />
                      Continue shaping
                    </button>
                  ) : (
                    <>
                      <button
                        id={`collect-insp-${insp.id}`}
                        type="button"
                        className="fw-btn fw-btn-sm"
                        onClick={() => onAddInspirationGoal(insp, '', false)}
                        aria-label={`Save ${insp.title} for later`}
                      >
                        <Bookmark size={14} />
                        Save
                      </button>
                      <button
                        id={`choose-insp-${insp.id}`}
                        type="button"
                        className="fw-btn fw-btn-sm fw-btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => {
                          onAddInspirationGoal(insp, '', true);
                          onContinue();
                        }}
                      >
                        Shape this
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
    </section>
  );
}
