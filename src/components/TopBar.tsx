import { Check, Layers, Shield } from 'lucide-react';
import { VulcanMark } from './VulcanMark';
import { getActiveGoal } from '../services/storage';
import type { ParticipantRecord, WorkspaceId } from '../types/flowworks';

export const WORKSPACE_STEPS: Array<{ id: WorkspaceId; number: number; shortLabel: string }> = [
  { id: 'explore', number: 1, shortLabel: 'Life' },
  { id: 'discover', number: 2, shortLabel: 'Ideas' },
  { id: 'concrete', number: 3, shortLabel: 'Shape' },
  { id: 'patterns', number: 4, shortLabel: 'Patterns' },
  { id: 'approach', number: 5, shortLabel: 'Approach' },
  { id: 'compose', number: 6, shortLabel: '2027' },
];

interface TopBarProps {
  record: ParticipantRecord;
  onSelectWorkspace: (id: WorkspaceId) => void;
  onOpenUtility: () => void;
  onOpenCanvas: () => void;
}

export function TopBar({
  record,
  onSelectWorkspace,
  onOpenUtility,
  onOpenCanvas,
}: TopBarProps) {
  const activeGoal = getActiveGoal(record);
  const currentIdx = WORKSPACE_STEPS.findIndex((s) => s.id === record.currentWorkspace);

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
        <button
          type="button"
          className="fw-brand"
          onClick={() => onSelectWorkspace('explore')}
          aria-label="Flowworks home"
        >
          <VulcanMark size={32} variant="badge" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span className="fw-brand-mark">Flowworks</span>
            <span className="fw-brand-tag">
              Step {currentIdx + 1} of 6 · {record.planningYear}
            </span>
          </div>
        </button>

        <nav className="fw-step-dots" aria-label="Journey steps">
          {WORKSPACE_STEPS.map((step) => {
            const active = record.currentWorkspace === step.id;
            const done = isStepComplete(step.id);
            return (
              <button
                key={step.id}
                id={`nav-workspace-${step.id}`}
                type="button"
                className={`fw-step-pill ${active ? 'is-active' : ''} ${done && !active ? 'is-done' : ''}`}
                onClick={() => onSelectWorkspace(step.id)}
                aria-current={active ? 'step' : undefined}
              >
                {done && !active && <Check size={12} strokeWidth={2.6} />}
                <span>{step.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <div className="fw-topbar-actions">
          <button
            id="btn-open-canvas"
            type="button"
            className="fw-btn fw-btn-sm"
            onClick={onOpenCanvas}
          >
            <Layers size={14} />
            <span>Canvas ({record.goals.length})</span>
          </button>
          <button
            id="btn-save-privacy"
            type="button"
            className="fw-btn fw-btn-sm fw-btn-ghost"
            onClick={onOpenUtility}
            aria-label="Save backup and privacy controls"
            title="Save, backup, and privacy"
          >
            <Shield size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
