import { useState } from 'react';
import { ArrowRight, Compass, Edit3, Plus } from 'lucide-react';
import { getAllAreas } from '../../services/storage';
import type { AreaIntention, LifeArea, ParticipantRecord } from '../../types/flowworks';

interface ExploreLifeWorkspaceProps {
  record: ParticipantRecord;
  onUpdateReflections: (field: keyof ParticipantRecord['openingReflections'], value: string) => void;
  onSetAreaIntention: (areaId: string, intention: AreaIntention | null) => void;
  onSetAreaNote: (areaId: string, note: string) => void;
  onRenameArea: (areaId: string, newName: string) => void;
  onAddCustomArea: (area: LifeArea) => void;
  onContinue: () => void;
}

const INTENTION_OPTIONS: Array<{ value: AreaIntention; label: string }> = [
  { value: 'keep', label: 'Keep as it is' },
  { value: 'improve', label: 'Improve something' },
  { value: 'explore', label: 'Explore what I want' },
  { value: 'later', label: 'Leave for later' },
];

export function ExploreLifeWorkspace({
  record,
  onUpdateReflections,
  onSetAreaIntention,
  onSetAreaNote,
  onRenameArea,
  onAddCustomArea,
  onContinue,
}: ExploreLifeWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const chosenCount = Object.keys(record.lifeAreaIntentions).length;

  const [showWarmup, setShowWarmup] = useState(false);
  const [editingAreaId, setEditingAreaId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [showAddArea, setShowAddArea] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaTagline, setNewAreaTagline] = useState('');

  const handleAddAreaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;
    onAddCustomArea({
      id: `custom-area-${Date.now().toString(36)}`,
      name: newAreaName.trim(),
      tagline: newAreaTagline.trim() || 'Personal life lens',
      description: 'Custom area added for your own life map.',
      reflectionPrompt: 'What feels most alive here right now?',
      accentHex: '#352238',
      isCustom: true,
    });
    setNewAreaName('');
    setNewAreaTagline('');
    setShowAddArea(false);
  };

  return (
    <section aria-labelledby="ws-explore-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Compass size={14} />
          Workspace 1 of 6 · Explore your life
        </div>
        <h1 id="ws-explore-title" className="fw-title">
          Where does your attention belong in {record.planningYear}?
        </h1>
        <p className="fw-subtitle">
          These eight lenses are adaptable starting points—not a test or a score. Maintaining something good is just as
          valid as starting an improvement project. Skip, rename, or add lenses anytime.
        </p>
      </div>

      {/* Approachable optional opening prompts */}
      <div className="fw-card" style={{ marginBottom: 20, background: 'var(--bg-surface)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 2 }}>
              Optional Opening Prompts (10-min warmup)
            </p>
            <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Four quick questions to notice what is already working and what wants room—skip if you already know.
            </div>
          </div>
          <button
            id="btn-toggle-warmup"
            type="button"
            className="fw-btn fw-btn-sm"
            onClick={() => setShowWarmup((v) => !v)}
          >
            {showWarmup ? 'Hide prompts' : 'Open 4 warmup prompts'}
          </button>
        </div>

        {showWarmup && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginTop: 14 }}>
            {(
              [
                ['preserve', 'What is going well that you want to preserve?'],
                ['bothering', 'What keeps bothering you?'],
                ['moreRoom', 'What do you wish you had more room for?'],
                ['postponed', 'What matters but keeps getting postponed?'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`warmup-${key}`} style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                  {label}
                </label>
                <textarea
                  id={`warmup-${key}`}
                  className="fw-textarea"
                  style={{ minHeight: 62, fontSize: 13 }}
                  placeholder="A few honest words…"
                  value={record.openingReflections[key]}
                  onChange={(e) => onUpdateReflections(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 8 Adaptable Life Areas + Custom */}
      <div className="fw-areas-grid">
        {allAreas.map((area) => {
          const current = record.lifeAreaIntentions[area.id];
          const isRenaming = editingAreaId === area.id;

          return (
            <article
              key={area.id}
              className={`fw-card fw-card-interactive fw-area-card ${current ? 'is-selected' : ''}`}
            >
              <div className="fw-area-top">
                <div style={{ flex: 1, minWidth: 0 }}>
                  {isRenaming ? (
                    <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                      <input
                        type="text"
                        className="fw-input"
                        style={{ padding: '4px 8px', fontSize: 14 }}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <h2 className="fw-area-title">{area.name}</h2>
                      <button
                        type="button"
                        className="fw-btn fw-btn-ghost fw-btn-sm"
                        style={{ padding: '2px 5px' }}
                        title="Rename this life lens"
                        aria-label={`Rename ${area.name}`}
                        onClick={() => {
                          setEditingAreaId(area.id);
                          setRenameDraft(area.name);
                        }}
                      >
                        <Edit3 size={12} />
                      </button>
                    </div>
                  )}
                  <p className="fw-area-desc">{area.tagline}</p>
                </div>
                <span className="fw-area-dot" style={{ background: area.accentHex }} aria-hidden="true" />
              </div>

              <div className="fw-intent-group-4" role="group" aria-label={`Intention for ${area.name}`}>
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
                  style={{ fontSize: 13, padding: '8px 10px' }}
                  placeholder={area.reflectionPrompt}
                  value={current.note}
                  onChange={(e) => onSetAreaNote(area.id, e.target.value)}
                  aria-label={`Note for ${area.name}`}
                />
              )}
            </article>
          );
        })}

        {/* Add Custom Area Card */}
        <article className="fw-card" style={{ background: 'var(--bg-surface)', borderStyle: 'dashed', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {!showAddArea ? (
            <button
              type="button"
              className="fw-btn fw-btn-ghost"
              style={{ height: '100%', minHeight: 110, flexDirection: 'column', gap: 6 }}
              onClick={() => setShowAddArea(true)}
            >
              <Plus size={18} />
              <span>Add your own life lens</span>
              <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--ink-muted)' }}>
                e.g., Creative venture, Caregiving, Adventure
              </span>
            </button>
          ) : (
            <form onSubmit={handleAddAreaSubmit} style={{ display: 'grid', gap: 8 }}>
              <p className="fw-section-label" style={{ margin: 0 }}>New life lens</p>
              <input
                type="text"
                className="fw-input"
                placeholder="Name (e.g., Caregiving & Family)"
                value={newAreaName}
                onChange={(e) => setNewAreaName(e.target.value)}
                required
              />
              <input
                type="text"
                className="fw-input"
                placeholder="Short description (optional)"
                value={newAreaTagline}
                onChange={(e) => setNewAreaTagline(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="submit" className="fw-btn fw-btn-sm fw-btn-primary">Add lens</button>
                <button type="button" className="fw-btn fw-btn-sm" onClick={() => setShowAddArea(false)}>Cancel</button>
              </div>
            </form>
          )}
        </article>
      </div>

      <div className="fw-stage-footer">
        <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          {chosenCount === 0
            ? 'Mark any lenses that feel relevant—or skip straight to browse examples and possibilities.'
            : `${chosenCount} life ${chosenCount === 1 ? 'lens' : 'lenses'} noted on your personal canvas.`}
        </div>
        <button id="btn-explore-continue" type="button" className="fw-btn fw-btn-primary" onClick={onContinue}>
          Discover possibilities
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
