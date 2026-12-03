import { Compass, FileDown, X } from 'lucide-react';
import { getGoalImage } from '../content/media';
import { getActiveGoal, getAllAreas } from '../services/storage';
import type { ParticipantRecord, WorkspaceId } from '../types/flowworks';

interface PersonalCanvasProps {
  record: ParticipantRecord;
  open: boolean;
  onClose: () => void;
  onSelectWorkspace: (id: WorkspaceId) => void;
  onSelectGoal: (goalId: string) => void;
  onDownloadPdf: () => void;
  pdfBusy: boolean;
}

export function PersonalCanvas({
  record,
  open,
  onClose,
  onSelectWorkspace,
  onSelectGoal,
  onDownloadPdf,
  pdfBusy,
}: PersonalCanvasProps) {
  if (!open) return null;

  const allAreas = getAllAreas(record);
  const activeGoal = getActiveGoal(record);
  const selectedAreas = Object.entries(record.lifeAreaIntentions);

  return (
    <div
      className="fw-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Your Personal Canvas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="fw-drawer-sheet">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 2 }}>
              Your {record.planningYear} Canvas
            </p>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
              Saved privately in your browser
            </p>
          </div>
          <button type="button" className="fw-btn fw-btn-sm fw-btn-ghost" onClick={onClose} aria-label="Close canvas">
            <X size={18} />
          </button>
        </div>

        {/* Collected Goals with editorial thumbnails */}
        <div className="fw-canvas-block">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="fw-section-label" style={{ margin: 0 }}>
              Goals & Directions ({record.goals.length})
            </span>
            <button
              type="button"
              className="fw-btn fw-btn-sm fw-btn-ghost"
              onClick={() => {
                onClose();
                onSelectWorkspace('discover');
              }}
            >
              + Add
            </button>
          </div>

          {record.goals.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Pick a goal idea to begin building your {record.planningYear} canvas.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {record.goals.map((g, idx) => {
                const isCurrent = activeGoal?.id === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      onSelectGoal(g.id);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 10,
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${isCurrent ? 'var(--brand-aubergine)' : 'var(--border-hairline)'}`,
                      background: isCurrent ? 'var(--brand-aubergine-soft)' : '#fff',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <img
                      src={getGoalImage(g.inspirationId || g.id, g.areaIds[0], idx)}
                      alt=""
                      style={{
                        width: 56,
                        height: 44,
                        borderRadius: 10,
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {g.title}
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                        <span className="fw-badge fw-badge-neutral" style={{ textTransform: 'capitalize', fontSize: 10 }}>
                          {g.status}
                        </span>
                        {g.statementConfirmed && (
                          <span className="fw-badge fw-badge-confirmed" style={{ fontSize: 10 }}>
                            Confirmed
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Life Lenses */}
        {selectedAreas.length > 0 && (
          <div className="fw-canvas-block">
            <span className="fw-section-label">Life Lenses ({selectedAreas.length})</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {selectedAreas.map(([aid, info]) => {
                const area = allAreas.find((a) => a.id === aid);
                if (!area) return null;
                return (
                  <span key={aid} className="fw-badge fw-badge-neutral">
                    {area.name} · {info.intention}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div style={{ marginTop: 20, display: 'grid', gap: 10 }}>
          <button
            id="canvas-download-pdf"
            type="button"
            className="fw-btn fw-btn-primary"
            style={{ width: '100%' }}
            disabled={record.goals.length === 0 || pdfBusy}
            onClick={onDownloadPdf}
          >
            <FileDown size={16} />
            {pdfBusy ? 'Composing PDF…' : `Download ${record.planningYear} PDF`}
          </button>
          <button
            type="button"
            className="fw-btn"
            style={{ width: '100%' }}
            onClick={() => {
              onClose();
              onSelectWorkspace('compose');
            }}
          >
            <Compass size={15} />
            View {record.planningYear} Timeline
          </button>
        </div>
      </aside>
    </div>
  );
}
