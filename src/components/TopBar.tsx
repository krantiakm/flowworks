import { Check, FolderOpen, PanelRight, Shield } from 'lucide-react';
import { VulcanMark } from './VulcanMark';
import { getActiveGoal } from '../services/storage';
import type { ParticipantRecord, WorkspaceId } from '../types/flowworks';

const WORKSPACE_STEPS: Array<{ id: WorkspaceId; number: number; shortLabel: string; title: string }> = [
  { id: 'explore', number: 1, shortLabel: 'Explore life', title: 'Explore your life' },
  { id: 'discover', number: 2, shortLabel: 'Possibilities', title: 'Discover possibilities' },
  { id: 'concrete', number: 3, shortLabel: 'Make concrete', title: 'Make a goal concrete' },
  { id: 'patterns', number: 4, shortLabel: 'Patterns', title: 'Recognize patterns' },
  { id: 'approach', number: 5, shortLabel: 'Approach', title: 'Find an approach' },
  { id: 'compose', number: 6, shortLabel: 'Compose 2027', title: 'Compose the year' },
];

interface TopBarProps {
  record: ParticipantRecord;
  onSelectWorkspace: (id: WorkspaceId) => void;
  onOpenUtility: () => void;
  onToggleMobileCanvas: () => void;
}

export function TopBar({
  record,
  onSelectWorkspace,
  onOpenUtility,
  onToggleMobileCanvas,
}: TopBarProps) {
  const activeGoal = getActiveGoal(record);

  const isStepComplete = (id: WorkspaceId): boolean => {
    switch (id) {
      case 'explore':
        return Object.keys(record.lifeAreaIntentions).length > 0;
      case 'discover':
        return record.goals.length > 0;
      case 'concrete':
        return record.goals.some((g) => g.statementConfirmed || g.status === 'exploratory');
      case 'patterns':
        return record.goalPatternLinks.length > 0;
      case 'approach':
        return Boolean(activeGoal?.approach.confirmed);
      case 'compose':
        return record.yearComposition.planConfirmed;
    }
  };

  return (
    <header className="fw-topbar">
      <div className="fw-topbar-inner">
        <div className="fw-brand" style={{ alignItems: 'center' }}>
          <VulcanMark size={32} variant="badge" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span className="fw-brand-mark" style={{ fontSize: 19 }}>
              Flowworks
            </span>
            <span className="fw-brand-tag" style={{ fontSize: 10 }}>
              Vulcan · {record.planningYear}
            </span>
          </div>
        </div>

        <nav className="fw-rail" aria-label="Flowworks journey workspaces">
          {WORKSPACE_STEPS.map((step) => {
            const active = record.currentWorkspace === step.id;
            const done = isStepComplete(step.id);
            return (
              <button
                key={step.id}
                id={`nav-workspace-${step.id}`}
                type="button"
                className={`fw-rail-step ${active ? 'is-active' : ''} ${done && !active ? 'is-done' : ''}`}
                onClick={() => onSelectWorkspace(step.id)}
                aria-current={active ? 'step' : undefined}
              >
                <span className="fw-rail-num">
                  {done && !active ? <Check size={12} strokeWidth={2.6} /> : step.number}
                </span>
                <span>{step.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="fw-topbar-actions">
          <button
            id="btn-toggle-canvas"
            type="button"
            className="fw-btn fw-btn-sm fw-mobile-canvas-toggle"
            onClick={onToggleMobileCanvas}
          >
            <PanelRight size={15} />
            Canvas
          </button>
          <button
            id="btn-save-privacy"
            type="button"
            className="fw-btn fw-btn-sm"
            onClick={onOpenUtility}
            title="Save backup, privacy controls, Vulcan export, or reset"
          >
            <Shield size={14} />
            <span>Save & Privacy</span>
            <FolderOpen size={14} style={{ opacity: 0.65 }} />
          </button>
        </div>
      </div>
    </header>
  );
}
