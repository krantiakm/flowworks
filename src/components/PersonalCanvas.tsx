import { ArrowUpRight, Compass, FileDown, Layers, Sparkles, X } from 'lucide-react';
import { PATTERN_PROMPTS } from '../content/patterns';
import { getActiveGoal, getAllAreas } from '../services/storage';
import type { ParticipantRecord, WorkspaceId } from '../types/flowworks';

interface PersonalCanvasProps {
  record: ParticipantRecord;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectWorkspace: (id: WorkspaceId) => void;
  onSelectGoal: (goalId: string) => void;
  onDownloadPdf: () => void;
  pdfBusy: boolean;
}

export function PersonalCanvas({
  record,
  mobileOpen,
  onCloseMobile,
  onSelectWorkspace,
  onSelectGoal,
  onDownloadPdf,
  pdfBusy,
}: PersonalCanvasProps) {
  const allAreas = getAllAreas(record);
  const activeGoal = getActiveGoal(record);
  const selectedAreas = Object.entries(record.lifeAreaIntentions);
  const activeLinks = activeGoal
    ? record.goalPatternLinks.filter((l) => l.goalId === activeGoal.id)
    : [];

  return (
    <aside
      className={`fw-canvas-rail ${mobileOpen ? 'is-open-mobile' : ''}`}
      aria-label="Personal Canvas"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div>
          <p className="fw-section-label" style={{ marginBottom: 2 }}>
            Personal Canvas · {record.planningYear}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
            Saved in this browser · Private by default
          </p>
        </div>
        {mobileOpen && (
          <button type="button" className="fw-btn fw-btn-ghost fw-btn-sm" onClick={onCloseMobile} aria-label="Close canvas">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Active Goal Card */}
      <div className="fw-canvas-block">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span className="fw-section-label" style={{ margin: 0 }}>
            Active Goal
          </span>
          {activeGoal && (
            <button
              type="button"
              className="fw-btn fw-btn-ghost fw-btn-sm"
              style={{ padding: '2px 6px', fontSize: 11.5 }}
              onClick={() => onSelectWorkspace('concrete')}
            >
              Shape <ArrowUpRight size={12} />
            </button>
          )}
        </div>

        {activeGoal ? (
          <div
            style={{
              background: '#fff',
              border: '1px solid var(--border-hairline)',
              borderLeft: `3px solid ${
                activeGoal.status === 'exploratory'
                  ? 'var(--brand-copper)'
                  : activeGoal.status === 'maintenance'
                    ? 'var(--brand-teal)'
                    : 'var(--brand-aubergine)'
              }`,
              borderRadius: 'var(--radius-md)',
              padding: '12px 13px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 6 }}>
              {activeGoal.status === 'exploratory' ? (
                <span className="fw-badge fw-badge-exploratory">Direction / Exploratory</span>
              ) : activeGoal.statementConfirmed ? (
                <span className="fw-badge fw-badge-confirmed">Confirmed</span>
              ) : (
                <span className="fw-badge fw-badge-unconfirmed">Unconfirmed draft</span>
              )}
              {activeGoal.targetPeriod && (
                <span className="fw-badge fw-badge-neutral">{activeGoal.targetPeriod}</span>
              )}
            </div>
            <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 4 }}>{activeGoal.title}</div>
            {activeGoal.statement && (
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 14,
                  color: 'var(--ink-secondary)',
                  lineHeight: 1.45,
                }}
              >
                “{activeGoal.statement}”
              </p>
            )}
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
            No goal selected yet. Collect a possibility in Workspace 2 to start shaping it.
          </p>
        )}
      </div>

      {/* All Goals & Possibilities */}
      <div className="fw-canvas-block">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="fw-section-label" style={{ margin: 0 }}>
            Your Goals ({record.goals.length})
          </span>
          <button
            type="button"
            className="fw-btn fw-btn-ghost fw-btn-sm"
            style={{ padding: '2px 6px', fontSize: 11.5 }}
            onClick={() => onSelectWorkspace('discover')}
          >
            + Add
          </button>
        </div>
        {record.goals.length === 0 ? (
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Collect one goal to start, then add more as you compose your year.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {record.goals.map((g) => {
              const isCurrent = activeGoal?.id === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  className="fw-canvas-item"
                  style={{
                    border: 'none',
                    background: isCurrent ? 'var(--brand-aubergine-soft)' : 'transparent',
                    width: '100%',
                    textAlign: 'left',
                  }}
                  onClick={() => onSelectGoal(g.id)}
                >
                  <span
                    style={{
                      fontWeight: isCurrent ? 600 : 500,
                      fontSize: 13,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {g.title}
                  </span>
                  <span
                    className={`fw-badge ${
                      g.status === 'focus'
                        ? 'fw-badge-terracotta'
                        : g.status === 'maintenance'
                          ? 'fw-badge-confirmed'
                          : g.status === 'exploratory'
                            ? 'fw-badge-exploratory'
                            : 'fw-badge-neutral'
                    }`}
                    style={{ textTransform: 'capitalize', flexShrink: 0 }}
                  >
                    {g.status}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Life Areas */}
      <div className="fw-canvas-block">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="fw-section-label" style={{ margin: 0 }}>
            Life Lenses ({selectedAreas.length})
          </span>
          <button
            type="button"
            className="fw-btn fw-btn-ghost fw-btn-sm"
            style={{ padding: '2px 6px', fontSize: 11.5 }}
            onClick={() => onSelectWorkspace('explore')}
          >
            Browse
          </button>
        </div>
        {selectedAreas.length === 0 ? (
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Mark areas to keep, improve, explore, or leave for later.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {selectedAreas.map(([areaId, info]) => {
              const area = allAreas.find((a) => a.id === areaId);
              if (!area) return null;
              return (
                <div key={areaId} className="fw-canvas-item">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: area.accentHex,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {area.name}
                    </span>
                  </span>
                  <span
                    className={`fw-badge ${
                      info.intention === 'improve'
                        ? 'fw-badge-terracotta'
                        : info.intention === 'keep'
                          ? 'fw-badge-confirmed'
                          : info.intention === 'explore'
                            ? 'fw-badge-exploratory'
                            : 'fw-badge-neutral'
                    }`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {info.intention}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Goal Pattern Links */}
      <div className="fw-canvas-block">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="fw-section-label" style={{ margin: 0 }}>
            Patterns Linked ({activeLinks.length})
          </span>
          <button
            type="button"
            className="fw-btn fw-btn-ghost fw-btn-sm"
            style={{ padding: '2px 6px', fontSize: 11.5 }}
            onClick={() => onSelectWorkspace('patterns')}
          >
            Manage
          </button>
        </div>
        {activeLinks.length === 0 ? (
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Connect supporting or friction patterns to this goal.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {activeLinks.map((lk) => {
              const pEntry = record.patterns[lk.patternId];
              const prompt = PATTERN_PROMPTS.find((p) => p.id === lk.patternId);
              return (
                <div
                  key={lk.id}
                  style={{
                    fontSize: 12.5,
                    padding: '6px 9px',
                    background: 'var(--brand-lavender-soft)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{pEntry?.customTitle || prompt?.title || lk.patternId}</div>
                  <div style={{ fontSize: 11, color: 'var(--brand-aubergine)', marginTop: 2, textTransform: 'capitalize' }}>
                    {lk.relationType} {lk.chosenStance ? `· ${lk.chosenStance.replace('_', ' / ')}` : ''}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Approach Snapshot */}
      {activeGoal && (
        <div className="fw-canvas-block">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span className="fw-section-label" style={{ margin: 0 }}>
              Scaffolding
            </span>
            <button
              type="button"
              className="fw-btn fw-btn-ghost fw-btn-sm"
              style={{ padding: '2px 6px', fontSize: 11.5 }}
              onClick={() => onSelectWorkspace('approach')}
            >
              Adjust
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="fw-badge fw-badge-terracotta">
              <Layers size={11} />
              {activeGoal.approach.level === 'flexible'
                ? 'More freedom'
                : activeGoal.approach.level === 'anchored'
                  ? 'A few anchors'
                  : 'More scaffolding'}
            </span>
            {activeGoal.approach.confirmed ? (
              <span className="fw-badge fw-badge-confirmed">Confirmed</span>
            ) : (
              <span className="fw-badge fw-badge-neutral">Previewing</span>
            )}
          </div>
        </div>
      )}

      {/* Quick Takeaway Action */}
      <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          id="canvas-download-pdf"
          type="button"
          className="fw-btn fw-btn-primary"
          style={{ width: '100%' }}
          disabled={record.goals.length === 0 || pdfBusy}
          onClick={onDownloadPdf}
        >
          <FileDown size={15} />
          {pdfBusy ? 'Composing PDF…' : 'Download 2027 PDF'}
        </button>
        <button
          type="button"
          className="fw-btn fw-btn-sm"
          style={{ width: '100%' }}
          onClick={() => onSelectWorkspace('compose')}
        >
          <Compass size={14} />
          Compose Year View
        </button>
      </div>

      <div
        style={{
          marginTop: 16,
          padding: '10px 12px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-subtle)',
          fontSize: 11.5,
          color: 'var(--ink-secondary)',
          display: 'flex',
          gap: 8,
          alignItems: 'flex-start',
        }}
      >
        <Sparkles size={14} style={{ flexShrink: 0, marginTop: 2, color: 'var(--brand-aubergine)' }} />
        <span>
          Suggestions stay visibly unconfirmed until accepted. Download a JSON backup if you want to move between
          devices.
        </span>
      </div>
    </aside>
  );
}
