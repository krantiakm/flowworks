import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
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
  PlanRelationship,
  WorkspaceId,
  YearComposition,
} from './types/flowworks';

export default function App() {
  const [record, setRecord] = useState<ParticipantRecord>(() => loadRecord());
  const [utilityOpen, setUtilityOpen] = useState(false);
  const [mobileCanvasOpen, setMobileCanvasOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    saveRecord(record);
  }, [record]);

  const setWorkspace = (ws: WorkspaceId) => {
    setRecord((prev) => ({ ...prev, currentWorkspace: ws }));
    setMobileCanvasOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
    setRecord((prev) => ({
      ...prev,
      customAreas: [...prev.customAreas, area],
    }));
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
      const nextGoal = createGoalRecord({
        areaIds,
        title,
        originalAspiration: title,
        personalReason,
      });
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

  const handleAddPlanRelationship = (rel: PlanRelationship) => {
    setRecord((prev) => ({ ...prev, planRelationships: [...prev.planRelationships, rel] }));
  };

  const handleRemovePlanRelationship = (id: string) => {
    setRecord((prev) => ({
      ...prev,
      planRelationships: prev.planRelationships.filter((r) => r.id !== id),
    }));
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
        onToggleMobileCanvas={() => setMobileCanvasOpen((v) => !v)}
      />

      <div className="fw-main-grid">
        <main className="fw-stage">
          {record.currentWorkspace === 'explore' && (
            <ExploreLifeWorkspace
              record={record}
              onUpdateReflections={handleUpdateReflections}
              onSetAreaIntention={handleSetAreaIntention}
              onSetAreaNote={handleSetAreaNote}
              onRenameArea={handleRenameArea}
              onAddCustomArea={handleAddCustomArea}
              onContinue={() => setWorkspace('discover')}
            />
          )}

          {record.currentWorkspace === 'discover' && (
            <DiscoverPossibilitiesWorkspace
              record={record}
              onAddInspirationGoal={handleAddInspirationGoal}
              onAddCustomGoal={handleAddCustomGoal}
              onSelectGoal={handleSelectGoal}
              onBack={() => setWorkspace('explore')}
              onContinue={() => setWorkspace('concrete')}
            />
          )}

          {record.currentWorkspace === 'concrete' && (
            <MakeConcreteWorkspace
              record={record}
              onUpdateGoal={handleUpdateGoal}
              onSelectGoal={handleSelectGoal}
              onBack={() => setWorkspace('discover')}
              onContinue={() => setWorkspace('patterns')}
              onJumpToDiscover={() => setWorkspace('discover')}
            />
          )}

          {record.currentWorkspace === 'patterns' && (
            <RecognizePatternsWorkspace
              record={record}
              onUpdatePattern={handleUpdatePattern}
              onUpsertGoalPatternLink={handleUpsertGoalPatternLink}
              onBack={() => setWorkspace('concrete')}
              onContinue={() => setWorkspace('approach')}
            />
          )}

          {record.currentWorkspace === 'approach' && (
            <FindApproachWorkspace
              record={record}
              onUpdateGoal={handleUpdateGoal}
              onUpdatePattern={handleUpdatePattern}
              onUpsertGoalPatternLink={handleUpsertGoalPatternLink}
              onBack={() => setWorkspace('patterns')}
              onContinue={() => setWorkspace('compose')}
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
              onAddPlanRelationship={handleAddPlanRelationship}
              onRemovePlanRelationship={handleRemovePlanRelationship}
              onUpdatePrivacy={handleUpdatePrivacy}
              onAddAnotherGoal={() => setWorkspace('discover')}
              onDownloadPdf={handleDownloadPdf}
              onExportVulcan={handleExportVulcan}
              pdfBusy={pdfBusy}
              onBack={() => setWorkspace('approach')}
            />
          )}
        </main>

        <PersonalCanvas
          record={record}
          mobileOpen={mobileCanvasOpen}
          onCloseMobile={() => setMobileCanvasOpen(false)}
          onSelectWorkspace={setWorkspace}
          onSelectGoal={(goalId) => {
            handleSelectGoal(goalId);
            setWorkspace('concrete');
          }}
          onDownloadPdf={handleDownloadPdf}
          pdfBusy={pdfBusy}
        />
      </div>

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
