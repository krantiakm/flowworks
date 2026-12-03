import { useState } from 'react';
import { ArrowLeft, Check, Database, FileDown, Plus, Sparkles, X } from 'lucide-react';
import { getAllAreas } from '../../services/storage';
import type {
  GoalRecord,
  GoalStatus,
  ParticipantRecord,
  PlanRelationship,
  PlanRelationType,
  YearComposition,
} from '../../types/flowworks';

const STATUS_OPTIONS: Array<{ value: GoalStatus; label: string }> = [
  { value: 'focus', label: 'Focus goal' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'exploratory', label: 'Exploratory' },
  { value: 'deferred', label: 'Deferred' },
  { value: 'released', label: 'Released' },
];

const PLAN_REL_OPTIONS: Array<{ value: PlanRelationType; label: string }> = [
  { value: 'reinforcement', label: 'Mutually supportive' },
  { value: 'dependency', label: 'Dependency' },
  { value: 'conflict', label: 'Competing demand' },
  { value: 'trade_off', label: 'Conscious trade-off' },
];

function quarterBounds(startPeriod: string, targetPeriod: string): [number, number] {
  const qIdx = (s: string, fb: number): number => {
    const l = (s || '').toLowerCase();
    if (l.includes('q1') || l.includes('jan') || l.includes('already')) return 0;
    if (l.includes('q2') || l.includes('apr') || l.includes('jun')) return 1;
    if (l.includes('q3') || l.includes('jul') || l.includes('sep')) return 2;
    if (l.includes('q4') || l.includes('oct') || l.includes('dec')) return 3;
    return fb;
  };
  const s = qIdx(startPeriod, 0);
  const e = Math.max(s, qIdx(targetPeriod, s === 0 ? 1 : 3));
  return [s, e];
}

interface ComposeYearWorkspaceProps {
  record: ParticipantRecord;
  onUpdateGoal: (goalId: string, updater: (prev: GoalRecord) => GoalRecord) => void;
  onSelectGoalForEdit: (goalId: string) => void;
  onUpdateYear: (updater: (prev: YearComposition) => YearComposition) => void;
  onAddPlanRelationship: (rel: PlanRelationship) => void;
  onRemovePlanRelationship: (id: string) => void;
  onUpdatePrivacy: (patch: Partial<ParticipantRecord['privacy']>) => void;
  onAddAnotherGoal: () => void;
  onDownloadPdf: () => void;
  onExportVulcan: () => void;
  pdfBusy: boolean;
  onBack: () => void;
}

export function ComposeYearWorkspace({
  record,
  onUpdateGoal,
  onSelectGoalForEdit,
  onUpdateYear,
  onAddPlanRelationship,
  onRemovePlanRelationship,
  onUpdatePrivacy,
  onAddAnotherGoal,
  onDownloadPdf,
  onExportVulcan,
  pdfBusy,
  onBack,
}: ComposeYearWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const [newYearBoundary, setNewYearBoundary] = useState('');
  const [relFrom, setRelFrom] = useState(record.goals[0]?.id || '');
  const [relTo, setRelTo] = useState(record.goals[1]?.id || '');
  const [relType, setRelType] = useState<PlanRelationType>('reinforcement');
  const [relNote, setRelNote] = useState('');

  const focusGoals = record.goals.filter((g) => g.status === 'focus');
  const activeTimelineGoals = record.goals.filter(
    (g) => g.status === 'focus' || g.status === 'maintenance' || g.status === 'exploratory',
  );
  const deferredGoals = record.goals.filter((g) => g.status === 'deferred');

  const addYearBoundary = () => {
    if (!newYearBoundary.trim()) return;
    onUpdateYear((prev) => ({
      ...prev,
      yearBoundaries: [...prev.yearBoundaries, newYearBoundary.trim()],
    }));
    setNewYearBoundary('');
  };

  const handleAddRel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!relFrom || !relTo || relFrom === relTo) return;
    onAddPlanRelationship({
      id: `prel-${Date.now().toString(36)}`,
      fromGoalId: relFrom,
      toGoalId: relTo,
      type: relType,
      note: relNote.trim(),
      confirmedByUser: true,
    });
    setRelNote('');
  };

  return (
    <section aria-labelledby="ws-compose-title">
      <div className="fw-workspace-header">
        <div className="fw-eyebrow">
          <Sparkles size={14} />
          Workspace 6 of 6 · Compose {record.planningYear}
        </div>
        <h1 id="ws-compose-title" className="fw-title">
          See your year as a coherent whole—and download your PDF
        </h1>
        <p className="fw-subtitle">
          Distribute effort across the four quarters, keep roughly 3–5 focus goals (no hard rule), protect maintenance
          and boundaries, and export your personal {record.planningYear} PDF.
        </p>
      </div>

      {/* 2027 VISUAL TIMELINE */}
      <div className="fw-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 2 }}>
              {record.planningYear} Effort Timeline (Start → Target)
            </p>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              {focusGoals.length} focus · {record.goals.filter((g) => g.status === 'maintenance').length} maintenance ·{' '}
              {record.goals.filter((g) => g.status === 'exploratory').length} exploratory · {deferredGoals.length}{' '}
              deferred
              {focusGoals.length > 5 && (
                <span style={{ color: 'var(--brand-copper)', fontWeight: 600 }}>
                  {' '}
                  — Consider whether all {focusGoals.length} focus goals fit comfortably at once.
                </span>
              )}
            </div>
          </div>
          <button type="button" className="fw-btn fw-btn-sm" onClick={onAddAnotherGoal}>
            <Plus size={14} />
            Add another goal
          </button>
        </div>

        {activeTimelineGoals.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
            Add a goal in Workspace 2 to see it mapped across {record.planningYear}.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            <div className="fw-timeline-grid" style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
              <span>GOAL</span>
              <span>Q1 (Jan–Mar)</span>
              <span>Q2 (Apr–Jun)</span>
              <span>Q3 (Jul–Sep)</span>
              <span>Q4 (Oct–Dec)</span>
            </div>
            {activeTimelineGoals.map((g) => {
              const [sQ, eQ] = quarterBounds(g.startPeriod, g.targetPeriod);
              const leftPct = sQ * 25;
              const widthPct = (eQ - sQ + 1) * 25;
              const bg =
                g.status === 'exploratory'
                  ? 'var(--brand-copper)'
                  : g.status === 'maintenance'
                    ? 'var(--brand-teal)'
                    : 'var(--brand-aubergine)';

              return (
                <div key={g.id} className="fw-timeline-grid">
                  <button
                    type="button"
                    className="fw-btn fw-btn-ghost fw-btn-sm"
                    style={{ justifyContent: 'flex-start', padding: '4px 6px', fontSize: 13, overflow: 'hidden' }}
                    onClick={() => onSelectGoalForEdit(g.id)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {g.title}
                    </span>
                  </button>
                  <div className="fw-timeline-track">
                    <div
                      className="fw-timeline-bar"
                      style={{ left: `calc(${leftPct}% + 3px)`, width: `calc(${widthPct}% - 6px)`, background: bg }}
                    >
                      {g.status} · {g.startPeriod.split(' ')[0]} → {g.targetPeriod ? g.targetPeriod.split(' ')[0] : 'Open'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fw-compose-grid">
        {/* Left: Manage Goals, Relationships, Boundaries */}
        <div style={{ display: 'grid', gap: 18 }}>
          {/* Goal status organiser */}
          <div className="fw-card">
            <p className="fw-section-label">Organize Status (Revise or Release Without Penalty)</p>
            <div style={{ display: 'grid', gap: 10 }}>
              {record.goals.map((g) => {
                const areaLabel = g.areaIds
                  .map((aid) => allAreas.find((a) => a.id === aid)?.name || aid)
                  .join(' · ');
                return (
                  <div
                    key={g.id}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div>
                        <strong style={{ fontSize: 14.5 }}>{g.title}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{areaLabel}</div>
                      </div>
                      <select
                        className="fw-select"
                        style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                        value={g.status}
                        aria-label={`Status for ${g.title}`}
                        onChange={(e) =>
                          onUpdateGoal(g.id, (prev) => ({ ...prev, status: e.target.value as GoalStatus }))
                        }
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {g.statement && (
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14.5, color: 'var(--ink-secondary)' }}>
                        “{g.statement}”
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Plan Relationships (when 2+ goals exist) */}
          {record.goals.length >= 2 && (
            <div className="fw-card">
              <p className="fw-section-label">Dependencies, Conflicts & Mutually Supportive Goals</p>
              <form onSubmit={handleAddRel} style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select className="fw-select" value={relFrom} onChange={(e) => setRelFrom(e.target.value)}>
                    {record.goals.map((g) => (
                      <option key={g.id} value={g.id}>{g.title}</option>
                    ))}
                  </select>
                  <select className="fw-select" value={relTo} onChange={(e) => setRelTo(e.target.value)}>
                    {record.goals.map((g) => (
                      <option key={g.id} value={g.id}>{g.title}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <select
                    className="fw-select"
                    style={{ maxWidth: 210 }}
                    value={relType}
                    onChange={(e) => setRelType(e.target.value as PlanRelationType)}
                  >
                    {PLAN_REL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="fw-input"
                    style={{ flex: 1, minWidth: 160 }}
                    placeholder="Brief note on how they interact…"
                    value={relNote}
                    onChange={(e) => setRelNote(e.target.value)}
                  />
                  <button type="submit" className="fw-btn fw-btn-sm">
                    <Plus size={14} /> Link
                  </button>
                </div>
              </form>

              {record.planRelationships.length > 0 && (
                <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
                  {record.planRelationships.map((pr) => {
                    const g1 = record.goals.find((g) => g.id === pr.fromGoalId)?.title || pr.fromGoalId;
                    const g2 = record.goals.find((g) => g.id === pr.toGoalId)?.title || pr.toGoalId;
                    return (
                      <div key={pr.id} className="fw-canvas-item" style={{ background: 'var(--bg-surface)' }}>
                        <span style={{ fontSize: 12.5 }}>
                          <strong>{g1}</strong> ↔ <strong>{g2}</strong>{' '}
                          <span className="fw-badge fw-badge-neutral">{pr.type.replace('_', ' ')}</span>
                          {pr.note ? ` — ${pr.note}` : ''}
                        </span>
                        <button
                          type="button"
                          className="fw-btn fw-btn-ghost fw-btn-sm"
                          onClick={() => onRemovePlanRelationship(pr.id)}
                          aria-label="Remove relationship"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Year Boundaries */}
          <div className="fw-card">
            <p className="fw-section-label">Boundaries to Protect Across {record.planningYear}</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                type="text"
                className="fw-input"
                placeholder="e.g., Protect Sunday afternoons; avoid weight-focused tracking; max 3 active projects…"
                value={newYearBoundary}
                onChange={(e) => setNewYearBoundary(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addYearBoundary();
                  }
                }}
              />
              <button type="button" className="fw-btn" onClick={addYearBoundary}>
                <Plus size={15} /> Add
              </button>
            </div>
            {record.yearComposition.yearBoundaries.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {record.yearComposition.yearBoundaries.map((b) => (
                  <span key={b} className="fw-badge fw-badge-neutral" style={{ padding: '5px 10px' }}>
                    {b}
                    <button
                      type="button"
                      style={{ border: 'none', background: 'transparent', padding: 0, marginLeft: 4, display: 'inline-flex' }}
                      onClick={() =>
                        onUpdateYear((prev) => ({
                          ...prev,
                          yearBoundaries: prev.yearBoundaries.filter((x) => x !== b),
                        }))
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

          {/* Confirm Plan */}
          <div className="fw-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 15 }}>Confirm your {record.planningYear} plan</strong>
              <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                Marks your plan confirmed on the PDF while keeping exploratory items clearly distinct.
              </div>
            </div>
            <button
              id="btn-confirm-year-plan"
              type="button"
              className={`fw-btn ${record.yearComposition.planConfirmed ? 'fw-btn-sage' : 'fw-btn-primary'}`}
              onClick={() =>
                onUpdateYear((prev) => ({
                  ...prev,
                  planConfirmed: !prev.planConfirmed,
                  confirmedAt: !prev.planConfirmed ? new Date().toISOString() : null,
                }))
              }
            >
              <Check size={15} />
              {record.yearComposition.planConfirmed ? 'Plan confirmed' : 'Confirm plan'}
            </button>
          </div>
        </div>

        {/* Right: PDF Privacy Options & Download Card */}
        <aside className="fw-paper-preview" aria-label="PDF export and preview">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--border-hairline)', paddingBottom: 10, marginBottom: 14 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600, color: 'var(--brand-aubergine)', letterSpacing: '0.08em' }}>
              FLOWWORKS {record.planningYear} PDF
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {record.privacy.displayName || 'Personal Edition'}
            </span>
          </div>

          <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            Your downloadable PDF is deliberately typeset and automatically paginated across A4 pages—including your
            year timeline, confirmed goals, progress signals, chosen scaffolding, first experiments, review points, and
            boundaries.
          </p>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: '#fff',
              border: '1px solid var(--border-hairline)',
              display: 'grid',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <p className="fw-section-label" style={{ margin: 0 }}>PDF Privacy Controls</p>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                id="pdf-include-patterns"
                type="checkbox"
                checked={record.privacy.pdfIncludePatterns}
                onChange={(e) => onUpdatePrivacy({ pdfIncludePatterns: e.target.checked })}
              />
              Include pattern observations & responses
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                id="pdf-include-notes"
                type="checkbox"
                checked={record.privacy.pdfIncludeNotes}
                onChange={(e) => onUpdatePrivacy({ pdfIncludeNotes: e.target.checked })}
              />
              Include private reflection notes
            </label>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <button
              id="btn-compose-download-pdf"
              type="button"
              className="fw-btn fw-btn-primary"
              style={{ width: '100%' }}
              disabled={record.goals.length === 0 || pdfBusy}
              onClick={onDownloadPdf}
            >
              <FileDown size={15} />
              {pdfBusy ? 'Composing PDF…' : `Download ${record.planningYear} Composed PDF`}
            </button>
            <button
              id="btn-compose-export-vulcan"
              type="button"
              className="fw-btn"
              style={{ width: '100%' }}
              onClick={onExportVulcan}
            >
              <Database size={15} />
              Export Structured File (Vulcan v2)
            </button>
          </div>
        </aside>
      </div>

      <div className="fw-stage-footer">
        <button type="button" className="fw-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          Find an approach
        </button>
        <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Saved locally in this browser. Download a backup JSON to keep a permanent cross-device copy.
        </div>
      </div>
    </section>
  );
}
