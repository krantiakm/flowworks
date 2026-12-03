import { useState } from 'react';
import { Check, Database, FileDown, Plus, Sparkles, X } from 'lucide-react';
import { getGoalImage, HERO_WELCOME_IMAGE } from '../../content/media';
import { getAllAreas } from '../../services/storage';
import type {
  GoalRecord,
  GoalStatus,
  ParticipantRecord,
  YearComposition,
} from '../../types/flowworks';

const STATUS_OPTIONS: Array<{ value: GoalStatus; label: string }> = [
  { value: 'focus', label: 'Focus goal' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'exploratory', label: 'Exploratory' },
  { value: 'deferred', label: 'Deferred' },
  { value: 'released', label: 'Released' },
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
  onUpdatePrivacy: (patch: Partial<ParticipantRecord['privacy']>) => void;
  onAddAnotherGoal: () => void;
  onDownloadPdf: () => void;
  onExportVulcan: () => void;
  pdfBusy: boolean;
}

export function ComposeYearWorkspace({
  record,
  onUpdateGoal,
  onSelectGoalForEdit,
  onUpdateYear,
  onUpdatePrivacy,
  onAddAnotherGoal,
  onDownloadPdf,
  onExportVulcan,
  pdfBusy,
}: ComposeYearWorkspaceProps) {
  const allAreas = getAllAreas(record);
  const [newYearBoundary, setNewYearBoundary] = useState('');

  const focusGoals = record.goals.filter((g) => g.status === 'focus');
  const activeTimelineGoals = record.goals.filter(
    (g) => g.status === 'focus' || g.status === 'maintenance' || g.status === 'exploratory',
  );

  const addYearBoundary = () => {
    if (!newYearBoundary.trim()) return;
    onUpdateYear((prev) => ({
      ...prev,
      yearBoundaries: [...prev.yearBoundaries, newYearBoundary.trim()],
    }));
    setNewYearBoundary('');
  };

  return (
    <section aria-labelledby="ws-compose-title">
      {/* Hero Keepsake PDF Banner */}
      <div className="fw-hero-card" style={{ minHeight: 240 }}>
        <img src={HERO_WELCOME_IMAGE} alt="" className="fw-hero-img" />
        <div className="fw-hero-scrim" />
        <div className="fw-hero-content" style={{ maxWidth: '100%', width: '100%' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#D4BFE2', marginBottom: 8 }}>
            <Sparkles size={13} /> Step 6 · Your {record.planningYear} Plan
          </div>
          <h1 id="ws-compose-title" className="fw-hero-title" style={{ fontSize: 'clamp(26px, 3.6vw, 36px)' }}>
            Your year, composed simply.
          </h1>
          <p className="fw-hero-sub" style={{ maxWidth: 560 }}>
            Review how your goals sit across {record.planningYear}, set your boundaries, and download a beautifully
            typeset PDF keepsake.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
            <button
              id="btn-compose-download-pdf"
              type="button"
              className="fw-btn"
              style={{ background: '#F4EFE7', color: '#352238', borderColor: '#F4EFE7' }}
              disabled={record.goals.length === 0 || pdfBusy}
              onClick={onDownloadPdf}
            >
              <FileDown size={16} />
              {pdfBusy ? 'Composing PDF…' : `Download ${record.planningYear} PDF`}
            </button>
            <button
              id="btn-compose-export-vulcan"
              type="button"
              className="fw-btn fw-btn-sm"
              style={{ background: 'rgba(244,239,231,0.16)', color: '#fff', borderColor: 'rgba(244,239,231,0.35)' }}
              onClick={onExportVulcan}
            >
              <Database size={14} /> Export Vulcan JSON
            </button>
          </div>
        </div>
      </div>

      {/* PDF Privacy Switches */}
      <div className="fw-card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
            <input
              id="pdf-include-patterns"
              type="checkbox"
              checked={record.privacy.pdfIncludePatterns}
              onChange={(e) => onUpdatePrivacy({ pdfIncludePatterns: e.target.checked })}
            />
            Include patterns in PDF
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
            <input
              id="pdf-include-notes"
              type="checkbox"
              checked={record.privacy.pdfIncludeNotes}
              onChange={(e) => onUpdatePrivacy({ pdfIncludeNotes: e.target.checked })}
            />
            Include private notes in PDF
          </label>
        </div>

        <button
          id="btn-confirm-year-plan"
          type="button"
          className={`fw-btn fw-btn-sm ${record.yearComposition.planConfirmed ? 'fw-btn-sage' : 'fw-btn-primary'}`}
          onClick={() =>
            onUpdateYear((prev) => ({
              ...prev,
              planConfirmed: !prev.planConfirmed,
              confirmedAt: !prev.planConfirmed ? new Date().toISOString() : null,
            }))
          }
        >
          <Check size={14} />
          {record.yearComposition.planConfirmed ? 'Plan confirmed' : 'Mark plan confirmed'}
        </button>
      </div>

      {/* 2027 Q1–Q4 Visual Timeline */}
      <div className="fw-card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 2 }}>
              {record.planningYear} Timeline
            </p>
            <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              {focusGoals.length} focus · {record.goals.filter((g) => g.status === 'exploratory').length} exploratory
              {focusGoals.length > 5 && (
                <span style={{ color: 'var(--brand-copper)', fontWeight: 600 }}> — Consider deferring 1–2 to protect calm.</span>
              )}
            </div>
          </div>
          <button type="button" className="fw-btn fw-btn-sm" onClick={onAddAnotherGoal}>
            <Plus size={14} /> Add another goal
          </button>
        </div>

        {activeTimelineGoals.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Add a goal to see your timeline.</p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="fw-timeline-grid" style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
              <span>GOAL</span>
              <span>Q1</span>
              <span>Q2</span>
              <span>Q3</span>
              <span>Q4</span>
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
                    style={{ justifyContent: 'flex-start', padding: '4px 6px', fontSize: 13.5, overflow: 'hidden' }}
                    onClick={() => onSelectGoalForEdit(g.id)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</span>
                  </button>
                  <div className="fw-timeline-track">
                    <div
                      className="fw-timeline-bar"
                      style={{ left: `calc(${leftPct}% + 3px)`, width: `calc(${widthPct}% - 6px)`, background: bg }}
                    >
                      {g.status}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Photographic Goal Cards */}
      <div className="fw-photo-grid" style={{ marginBottom: 18 }}>
        {record.goals.map((g, idx) => {
          const areaName = allAreas.find((a) => a.id === g.areaIds[0])?.name || 'Focus';
          return (
            <article key={g.id} className="fw-photo-card">
              <div className="fw-photo-media" style={{ aspectRatio: '16 / 7' }}>
                <img src={getGoalImage(g.inspirationId || g.id, g.areaIds[0], idx)} alt="" loading="lazy" />
                <div className="fw-photo-scrim" />
                <div className="fw-photo-overlay" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, textTransform: 'uppercase', color: '#F4EFE7' }}>
                    {areaName}
                  </span>
                  <select
                    className="fw-select"
                    style={{ width: 'auto', minHeight: 30, padding: '3px 10px', fontSize: 12, borderRadius: 999 }}
                    value={g.status}
                    aria-label={`Status for ${g.title}`}
                    onChange={(e) => onUpdateGoal(g.id, (prev) => ({ ...prev, status: e.target.value as GoalStatus }))}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="fw-photo-body">
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 500 }}>{g.title}</strong>
                {g.statement && (
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>“{g.statement}”</p>
                )}
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                  {g.startPeriod} → {g.targetPeriod || 'Open direction'}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Year Boundaries */}
      <div className="fw-card">
        <p className="fw-section-label">Boundaries to protect in {record.planningYear}</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input
            type="text"
            className="fw-input"
            placeholder="e.g., Protect Sunday afternoons; avoid weight-focused tracking…"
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
              <span key={b} className="fw-badge fw-badge-neutral" style={{ padding: '6px 12px' }}>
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
    </section>
  );
}
