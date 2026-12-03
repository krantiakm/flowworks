import { useState } from 'react';
import { Edit3, Plus, Sparkles } from 'lucide-react';
import { getAreaImage, HERO_WELCOME_IMAGE } from '../../content/media';
import { getAllAreas } from '../../services/storage';
import type { AreaIntention, LifeArea, ParticipantRecord } from '../../types/flowworks';

interface ExploreLifeWorkspaceProps {
  record: ParticipantRecord;
  onUpdateReflections: (field: keyof ParticipantRecord['openingReflections'], value: string) => void;
  onSetAreaIntention: (areaId: string, intention: AreaIntention | null) => void;
  onSetAreaNote: (areaId: string, note: string) => void;
  onRenameArea: (areaId: string, newName: string) => void;
  onAddCustomArea: (area: LifeArea) => void;
}

const INTENTION_OPTIONS: Array<{ value: AreaIntention; label: string }> = [
  { value: 'keep', label: 'Keep' },
  { value: 'improve', label: 'Improve' },
  { value: 'explore', label: 'Explore' },
  { value: 'later', label: 'Later' },
];

export function ExploreLifeWorkspace({
  record,
  onUpdateReflections,
  onSetAreaIntention,
  onSetAreaNote,
  onRenameArea,
  onAddCustomArea,
}: ExploreLifeWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const [showWarmup, setShowWarmup] = useState(false);
  const [editingAreaId, setEditingAreaId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [showAddArea, setShowAddArea] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');

  const handleAddAreaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;
    onAddCustomArea({
      id: `custom-area-${Date.now().toString(36)}`,
      name: newAreaName.trim(),
      tagline: 'Your own life lens',
      description: 'Custom area added to your personal canvas.',
      reflectionPrompt: 'What feels most alive here?',
      accentHex: '#352238',
      isCustom: true,
    });
    setNewAreaName('');
    setShowAddArea(false);
  };

  return (
    <section aria-labelledby="ws-explore-title">
      {/* Warm Consumer Editorial Hero Cover */}
      <div className="fw-hero-card">
        <img src={HERO_WELCOME_IMAGE} alt="" className="fw-hero-img" />
        <div className="fw-hero-scrim" />
        <div className="fw-hero-content">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#D4BFE2',
              marginBottom: 10,
            }}
          >
            <Sparkles size={13} />
            Flowworks · {record.planningYear}
          </div>
          <h1 id="ws-explore-title" className="fw-hero-title">
            Design a year that fits how you actually live.
          </h1>
          <p className="fw-hero-sub">
            Tap the areas of life that feel alive right now—keeping something good is just as meaningful as starting
            something new.
          </p>
          <div style={{ marginTop: 16 }}>
            <button
              id="btn-toggle-warmup"
              type="button"
              className="fw-btn fw-btn-sm"
              style={{
                background: 'rgba(244, 239, 231, 0.16)',
                borderColor: 'rgba(244, 239, 231, 0.35)',
                color: '#fff',
                backdropFilter: 'blur(8px)',
              }}
              onClick={() => setShowWarmup((v) => !v)}
            >
              {showWarmup ? 'Hide reflection warmup' : 'Optional: 4 quick reflection prompts'}
            </button>
          </div>
        </div>
      </div>

      {/* Optional Warmup Drawer */}
      {showWarmup && (
        <div className="fw-card" style={{ marginBottom: 22 }}>
          <p className="fw-section-label">A calm 2-minute check-in</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {(
              [
                ['preserve', 'What is going well that you want to preserve?'],
                ['bothering', 'What keeps bothering you?'],
                ['moreRoom', 'What do you wish you had more room for?'],
                ['postponed', 'What matters but keeps getting postponed?'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`warmup-${key}`} style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  {label}
                </label>
                <textarea
                  id={`warmup-${key}`}
                  className="fw-textarea"
                  style={{ minHeight: 68, fontSize: 13.5 }}
                  placeholder="A few honest words…"
                  value={record.openingReflections[key]}
                  onChange={(e) => onUpdateReflections(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Magazine-style Photo Card Grid for the 8 Life Lenses */}
      <div className="fw-photo-grid">
        {allAreas.map((area) => {
          const current = record.lifeAreaIntentions[area.id];
          const isRenaming = editingAreaId === area.id;

          return (
            <article
              key={area.id}
              className={`fw-photo-card ${current ? 'is-selected' : ''}`}
            >
              <div className="fw-photo-media">
                <img src={getAreaImage(area.id)} alt={area.name} loading="lazy" />
                <div className="fw-photo-scrim" />
                <div className="fw-photo-overlay">
                  {isRenaming ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type="text"
                        className="fw-input"
                        style={{ minHeight: 34, padding: '4px 10px', fontSize: 14, color: 'var(--ink-primary)' }}
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            onRenameArea(area.id, renameDraft);
                            setEditingAreaId(null);
                          }
                        }}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="fw-btn fw-btn-sm fw-btn-primary"
                        onClick={() => {
                          onRenameArea(area.id, renameDraft);
                          setEditingAreaId(null);
                        }}
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 500, margin: 0, color: '#fff' }}>
                        {area.name}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAreaId(area.id);
                          setRenameDraft(area.name);
                        }}
                        aria-label={`Rename ${area.name}`}
                        style={{
                          border: 'none',
                          background: 'rgba(255,255,255,0.18)',
                          color: '#fff',
                          borderRadius: 999,
                          width: 28,
                          height: 28,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                    </div>
                  )}
                  <p style={{ margin: '3px 0 0', fontSize: 13, color: 'rgba(244, 239, 231, 0.88)', lineHeight: 1.35 }}>
                    {area.tagline}
                  </p>
                </div>
              </div>

              <div className="fw-photo-body">
                <div className="fw-intent-pills" role="group" aria-label={`Intention for ${area.name}`}>
                  {INTENTION_OPTIONS.map((opt) => {
                    const isActive = current?.intention === opt.value;
                    return (
                      <button
                        key={opt.value}
                        id={`area-${area.id}-${opt.value}`}
                        type="button"
                        className={`fw-intent-btn ${isActive ? `is-${opt.value}` : ''}`}
                        onClick={() => onSetAreaIntention(area.id, isActive ? null : opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {current && (
                  <input
                    type="text"
                    className="fw-input"
                    style={{ minHeight: 38, fontSize: 13.5, padding: '7px 12px' }}
                    placeholder={area.reflectionPrompt}
                    value={current.note}
                    onChange={(e) => onSetAreaNote(area.id, e.target.value)}
                    aria-label={`Brief note for ${area.name}`}
                  />
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add custom area quietly below */}
      <div style={{ marginTop: 18, textAlign: 'center' }}>
        {!showAddArea ? (
          <button type="button" className="fw-btn fw-btn-sm fw-btn-ghost" onClick={() => setShowAddArea(true)}>
            <Plus size={14} />
            Add your own life lens
          </button>
        ) : (
          <form
            onSubmit={handleAddAreaSubmit}
            className="fw-card"
            style={{ maxWidth: 420, margin: '0 auto', display: 'flex', gap: 8, padding: 14 }}
          >
            <input
              type="text"
              className="fw-input"
              placeholder="e.g., Caregiving, Adventure…"
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              required
              autoFocus
            />
            <button type="submit" className="fw-btn fw-btn-sm fw-btn-primary">Add</button>
            <button type="button" className="fw-btn fw-btn-sm fw-btn-ghost" onClick={() => setShowAddArea(false)}>
              Cancel
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
