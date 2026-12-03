import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, FileDown } from 'lucide-react';
import { TopBar, WORKSPACE_STEPS } from './components/TopBar';
import { PersonalCanvas } from './components/PersonalCanvas';
import { UtilityModal } from './components/UtilityModal';
import { ExploreLifeWorkspace } from './components/workspaces/ExploreLifeWorkspace';
import { DiscoverPossibilitiesWorkspace } from './components/workspaces/DiscoverPossibilitiesWorkspace';
import { MakeConcreteWorkspace } from './components/workspaces/MakeConcreteWorkspace';
import { RecognizePatternsWorkspace } from './components/workspaces/RecognizePatternsWorkspace';
import { FindApproachWorkspace } from './components/workspaces/FindApproachWorkspace';
import { ComposeYearWorkspace } from './components/workspaces/ComposeYearWorkspace';
import {
  buildVulcanExport,
  clearRecord,
  createGoalRecord,
  downloadJsonFile,
  loadRecord,
  saveRecord,
} from './services/storage';
import { downloadFlowworksPdf } from './services/pdfGenerator';
import type {
  AreaIntention,
  GoalInspiration,
  GoalPatternLink,
  GoalRecord,
  LifeArea,
  ParticipantRecord,
  PatternEntry,
  WorkspaceId,
  YearComposition,
} from './types/flowworks';

export default function App() {
  const [record, setRecord] = useState<ParticipantRecord>(() => loadRecord());
  const [utilityOpen, setUtilityOpen] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    saveRecord(record);
  }, [record]);

  const setWorkspace = (ws: WorkspaceId) => {
    setRecord((prev) => ({ ...prev, currentWorkspace: ws }));
    setCanvasOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentIdx = WORKSPACE_STEPS.findIndex((s) => s.id === record.currentWorkspace);
  const prevStep = currentIdx > 0 ? WORKSPACE_STEPS[currentIdx - 1] : null;
  const nextStep = currentIdx < WORKSPACE_STEPS.length - 1 ? WORKSPACE_STEPS[currentIdx + 1] : null;

  const handleUpdateReflections = (
    field: keyof ParticipantRecord['openingReflections'],
    value: string,
  ) => {
    setRecord((prev) => ({
      ...prev,
      openingReflections: { ...prev.openingReflections, [field]: value },
    }));
  };

  const handleSetAreaIntention = (areaId: string, intention: AreaIntention | null) => {
    setRecord((prev) => {
      const next = { ...prev.lifeAreaIntentions };
      if (!intention) delete next[areaId];
      else next[areaId] = { intention, note: next[areaId]?.note || '' };
      return { ...prev, lifeAreaIntentions: next };
    });
  };

  const handleSetAreaNote = (areaId: string, note: string) => {
    setRecord((prev) => {
      const existing = prev.lifeAreaIntentions[areaId];
      if (!existing) return prev;
      return {
        ...prev,
        lifeAreaIntentions: { ...prev.lifeAreaIntentions, [areaId]: { ...existing, note } },
      };
    });
  };

  const handleRenameArea = (areaId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setRecord((prev) => ({
      ...prev,
      renamedAreas: { ...prev.renamedAreas, [areaId]: trimmed },
    }));
  };

  const handleAddCustomArea = (area: LifeArea) => {
    setRecord((prev) => ({ ...prev, customAreas: [...prev.customAreas, area] }));
  };

  const handleAddInspirationGoal = (
    inspiration: GoalInspiration,
    personalReason: string,
    makeActive: boolean,
  ) => {
    setRecord((prev) => {
      const existing = prev.goals.find((g) => g.inspirationId === inspiration.id);
      if (existing) {
        return makeActive ? { ...prev, activeGoalId: existing.id } : prev;
      }
      const nextGoal = createGoalRecord({
        inspirationId: inspiration.id,
        areaIds: [inspiration.areaId],
        title: inspiration.title,
        originalAspiration: inspiration.roughPrompt,
        personalReason,
      });
      return {
        ...prev,
        goals: [...prev.goals, nextGoal],
        activeGoalId: makeActive ? nextGoal.id : prev.activeGoalId || nextGoal.id,
      };
    });
  };

  const handleAddCustomGoal = (
    areaIds: string[],
    title: string,
    personalReason: string,
    makeActive: boolean,
  ) => {
    setRecord((prev) => {
      const nextGoal = createGoalRecord({ areaIds, title, originalAspiration: title, personalReason });
      return {
        ...prev,
        goals: [...prev.goals, nextGoal],
        activeGoalId: makeActive ? nextGoal.id : prev.activeGoalId || nextGoal.id,
      };
    });
  };

  const handleSelectGoal = (goalId: string) => {
    setRecord((prev) => ({ ...prev, activeGoalId: goalId }));
  };

  const handleUpdateGoal = (goalId: string, updater: (prev: GoalRecord) => GoalRecord) => {
    setRecord((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId ? { ...updater(g), updatedAt: new Date().toISOString() } : g,
      ),
    }));
  };

  const handleUpdatePattern = (
    patternId: string,
    updater: (prev: PatternEntry | undefined) => PatternEntry | null,
  ) => {
    setRecord((prev) => {
      const next = { ...prev.patterns };
      const res = updater(next[patternId]);
      if (!res) delete next[patternId];
      else next[patternId] = res;
      return { ...prev, patterns: next };
    });
  };

  const handleUpsertGoalPatternLink = (
    goalId: string,
    patternId: string,
    updater: (prev: GoalPatternLink | undefined) => GoalPatternLink | null,
  ) => {
    setRecord((prev) => {
      const existing = prev.goalPatternLinks.find(
        (l) => l.goalId === goalId && l.patternId === patternId,
      );
      const nextVal = updater(existing);
      const filtered = prev.goalPatternLinks.filter(
        (l) => !(l.goalId === goalId && l.patternId === patternId),
      );
      return {
        ...prev,
        goalPatternLinks: nextVal ? [...filtered, nextVal] : filtered,
      };
    });
  };

  const handleUpdateYear = (updater: (prev: YearComposition) => YearComposition) => {
    setRecord((prev) => ({ ...prev, yearComposition: updater(prev.yearComposition) }));
  };

  const handleUpdatePrivacy = (patch: Partial<ParticipantRecord['privacy']>) => {
    setRecord((prev) => ({ ...prev, privacy: { ...prev.privacy, ...patch } }));
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      await downloadFlowworksPdf(record);
    } finally {
      setPdfBusy(false);
    }
  };

  const handleExportVulcan = () => {
    const vulcan = buildVulcanExport(record);
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`flowworks-vulcan-${dateSlug}.json`, vulcan);
  };

  return (
    <div className="fw-shell">
      <TopBar
        record={record}
        onSelectWorkspace={setWorkspace}
        onOpenUtility={() => setUtilityOpen(true)}
        onOpenCanvas={() => setCanvasOpen(true)}
      />

      <main className="fw-stage">
        {record.currentWorkspace === 'explore' && (
          <ExploreLifeWorkspace
            record={record}
            onUpdateReflections={handleUpdateReflections}
            onSetAreaIntention={handleSetAreaIntention}
            onSetAreaNote={handleSetAreaNote}
            onRenameArea={handleRenameArea}
            onAddCustomArea={handleAddCustomArea}
          />
        )}

        {record.currentWorkspace === 'discover' && (
          <DiscoverPossibilitiesWorkspace
            record={record}
            onAddInspirationGoal={handleAddInspirationGoal}
            onAddCustomGoal={handleAddCustomGoal}
            onSelectGoal={handleSelectGoal}
            onContinue={() => setWorkspace('concrete')}
          />
        )}

        {record.currentWorkspace === 'concrete' && (
          <MakeConcreteWorkspace
            record={record}
            onUpdateGoal={handleUpdateGoal}
            onSelectGoal={handleSelectGoal}
            onContinue={() => setWorkspace('patterns')}
            onJumpToDiscover={() => setWorkspace('discover')}
          />
        )}

        {record.currentWorkspace === 'patterns' && (
          <RecognizePatternsWorkspace
            record={record}
            onUpdatePattern={handleUpdatePattern}
            onUpsertGoalPatternLink={handleUpsertGoalPatternLink}
          />
        )}

        {record.currentWorkspace === 'approach' && (
          <FindApproachWorkspace
            record={record}
            onUpdateGoal={handleUpdateGoal}
            onUpdatePattern={handleUpdatePattern}
            onUpsertGoalPatternLink={handleUpsertGoalPatternLink}
          />
        )}

        {record.currentWorkspace === 'compose' && (
          <ComposeYearWorkspace
            record={record}
            onUpdateGoal={handleUpdateGoal}
            onSelectGoalForEdit={(goalId) => {
              handleSelectGoal(goalId);
              setWorkspace('concrete');
            }}
            onUpdateYear={handleUpdateYear}
            onUpdatePrivacy={handleUpdatePrivacy}
            onAddAnotherGoal={() => setWorkspace('discover')}
            onDownloadPdf={handleDownloadPdf}
            onExportVulcan={handleExportVulcan}
            pdfBusy={pdfBusy}
          />
        )}
      </main>

      {/* Thumb-friendly Sticky Consumer Bottom Dock */}
      <nav className="fw-bottom-dock" aria-label="Step navigation">
        <div className="fw-bottom-dock-inner">
          {prevStep ? (
            <button type="button" className="fw-btn fw-btn-sm" onClick={() => setWorkspace(prevStep.id)}>
              <ArrowLeft size={15} />
              <span>{prevStep.shortLabel}</span>
            </button>
          ) : (
            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Private · Auto-saved</span>
          )}

          {nextStep ? (
            <button
              id="dock-next-step"
              type="button"
              className="fw-btn fw-btn-primary"
              onClick={() => setWorkspace(nextStep.id)}
            >
              <span>Next: {nextStep.shortLabel}</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              id="dock-download-pdf"
              type="button"
              className="fw-btn fw-btn-primary"
              disabled={record.goals.length === 0 || pdfBusy}
              onClick={handleDownloadPdf}
            >
              <FileDown size={15} />
              <span>{pdfBusy ? 'Composing…' : 'Download PDF'}</span>
            </button>
          )}
        </div>
      </nav>

      <PersonalCanvas
        record={record}
        open={canvasOpen}
        onClose={() => setCanvasOpen(false)}
        onSelectWorkspace={setWorkspace}
        onSelectGoal={(goalId) => {
          handleSelectGoal(goalId);
          setWorkspace('concrete');
        }}
        onDownloadPdf={handleDownloadPdf}
        pdfBusy={pdfBusy}
      />

      {utilityOpen && (
        <UtilityModal
          record={record}
          onClose={() => setUtilityOpen(false)}
          onUpdateRecord={setRecord}
          onRestoreRecord={(next) => setRecord(next)}
          onResetAll={() => setRecord(clearRecord())}
        />
      )}
    </div>
  );
}
