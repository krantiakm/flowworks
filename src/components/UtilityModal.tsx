import { useRef, useState } from 'react';
import { Database, Download, RotateCcw, Share2, ShieldCheck, Upload, X } from 'lucide-react';
import type { ParticipantRecord } from '../types/flowworks';
import {
  buildFacilitatorShare,
  buildVulcanExport,
  downloadJsonFile,
  parseBackupFile,
} from '../services/storage';

interface UtilityModalProps {
  record: ParticipantRecord;
  onClose: () => void;
  onUpdateRecord: (updater: (prev: ParticipantRecord) => ParticipantRecord) => void;
  onRestoreRecord: (next: ParticipantRecord) => void;
  onResetAll: () => void;
}

export function UtilityModal({
  record,
  onClose,
  onUpdateRecord,
  onRestoreRecord,
  onResetAll,
}: UtilityModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownloadBackup = () => {
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`flowworks-backup-${dateSlug}.json`, record);
    setStatusMsg('Full personal backup downloaded. Store it privately or import it on another device to resume.');
    setErrorMsg('');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseBackupFile(text);
      onRestoreRecord(restored);
      setStatusMsg('Backup restored cleanly without losing any goals or patterns.');
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not read backup file.');
    }
    e.target.value = '';
  };

  const handleVulcanExport = () => {
    const vulcan = buildVulcanExport(record);
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`flowworks-vulcan-${dateSlug}.json`, vulcan);
    setStatusMsg('Structured Vulcan file (flowworks.vulcan.v2) downloaded. Nothing is transmitted automatically.');
    setErrorMsg('');
  };

  const handleFacilitatorExport = () => {
    if (!record.privacy.facilitatorShareApproved) return;
    const shareDoc = buildFacilitatorShare(record);
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`flowworks-facilitator-share-${dateSlug}.json`, shareDoc);
    setStatusMsg('Facilitator summary exported with your chosen privacy filters.');
    setErrorMsg('');
  };

  return (
    <div className="fw-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="utility-title">
      <div className="fw-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <p className="fw-section-label" style={{ marginBottom: 2 }}>
              Saving, Privacy & Exports
            </p>
            <h2 id="utility-title" style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500 }}>
              Your Flowworks Record
            </h2>
          </div>
          <button type="button" className="fw-btn fw-btn-ghost fw-btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 10,
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--brand-teal-soft)',
            marginBottom: 18,
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          <ShieldCheck size={18} style={{ color: 'var(--brand-teal)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Local browser storage only.</strong> No account is required and no facilitator can see your entries
            automatically. Because browser storage is convenient rather than a secure vault or cross-device sync,
            download a <strong>Backup (.json)</strong> if you want to keep a permanent copy or resume on another device.
          </div>
        </div>

        {statusMsg && (
          <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-teal-soft)', color: 'var(--brand-teal)', fontSize: 13, marginBottom: 14 }}>
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-copper-soft)', color: 'var(--brand-copper)', fontSize: 13, marginBottom: 14 }}>
            {errorMsg}
          </div>
        )}

        {/* Display name */}
        <div style={{ marginBottom: 18 }}>
          <label htmlFor="participant-name-input" className="fw-section-label" style={{ display: 'block' }}>
            Optional display name (shown on your PDF)
          </label>
          <input
            id="participant-name-input"
            type="text"
            className="fw-input"
            placeholder="e.g., Maya Chen (leave blank for Personal Edition)"
            value={record.privacy.displayName}
            onChange={(e) =>
              onUpdateRecord((prev) => ({
                ...prev,
                privacy: { ...prev.privacy, displayName: e.target.value },
              }))
            }
          />
        </div>

        {/* Save / Resume */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 14, marginBottom: 18 }}>
          <p className="fw-section-label">Backup & Restore</p>
          <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-secondary)' }}>
            Session ID: <code>{record.sessionId}</code> · Saved: {new Date(record.updatedAt).toLocaleString()}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button id="btn-download-backup" type="button" className="fw-btn" onClick={handleDownloadBackup}>
              <Download size={15} />
              Download Backup (.json)
            </button>
            <button id="btn-restore-backup" type="button" className="fw-btn" onClick={() => fileRef.current?.click()}>
              <Upload size={15} />
              Restore from Backup
            </button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleRestore} />
          </div>
        </div>

        {/* Vulcan Export */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 14, marginBottom: 18 }}>
          <p className="fw-section-label">Structured Export for Future Vulcan Import</p>
          <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-secondary)' }}>
            Downloads a versioned <code>flowworks.vulcan.v2</code> JSON file with stable goal and pattern IDs. Never
            transmitted automatically.
          </p>
          <button id="btn-export-vulcan" type="button" className="fw-btn" onClick={handleVulcanExport}>
            <Database size={15} />
            Export Vulcan JSON
          </button>
        </div>

        {/* Facilitator Sharing */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 14, marginBottom: 18 }}>
          <p className="fw-section-label">Optional Facilitator Sharing (Explicit Opt-In)</p>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13.5, marginBottom: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={record.privacy.facilitatorShareApproved}
              onChange={(e) =>
                onUpdateRecord((prev) => ({
                  ...prev,
                  privacy: { ...prev.privacy, facilitatorShareApproved: e.target.checked },
                }))
              }
              style={{ marginTop: 3 }}
            />
            <span>I explicitly choose to export a summary file to share with my workshop facilitator.</span>
          </label>
          {record.privacy.facilitatorShareApproved && (
            <div style={{ paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={record.privacy.sharePatterns}
                  onChange={(e) =>
                    onUpdateRecord((prev) => ({
                      ...prev,
                      privacy: { ...prev.privacy, sharePatterns: e.target.checked },
                    }))
                  }
                />
                Include pattern observations & goal links
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={record.privacy.shareNotes}
                  onChange={(e) =>
                    onUpdateRecord((prev) => ({
                      ...prev,
                      privacy: { ...prev.privacy, shareNotes: e.target.checked },
                    }))
                  }
                />
                Include private reflection notes
              </label>
              <div>
                <button type="button" className="fw-btn fw-btn-sm fw-btn-sage" onClick={handleFacilitatorExport}>
                  <Share2 size={14} />
                  Download Facilitator Summary
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Reset */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 14 }}>
          <p className="fw-section-label">Reset / Delete Local Session</p>
          {!confirmReset ? (
            <button
              id="btn-reset-request"
              type="button"
              className="fw-btn fw-btn-sm"
              style={{ color: 'var(--brand-copper)' }}
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} />
              Clear local session & start fresh
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--brand-copper)', fontWeight: 600 }}>
                Delete all local Flowworks entries?
              </span>
              <button
                id="btn-reset-confirm"
                type="button"
                className="fw-btn fw-btn-sm fw-btn-primary"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Yes, erase & start fresh
              </button>
              <button type="button" className="fw-btn fw-btn-sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
