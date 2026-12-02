import React, { useMemo, useState } from 'react';
import {
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsResearchBatchJob,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedVolumeRecord } from './cmsMergeHelpers';
import { Pause, Play, Plus, StepForward } from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

export const CmsResearchBatchStudio: React.FC<Props> = ({
  cmsState,
  volumes,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageAssignments = roleHasPermission(actor.role, 'manage_assignments');
  const canDraft = roleHasPermission(actor.role, 'draft_articles');

  const [batchName, setBatchName] = useState('Volume 01 Pilot Discipline Scaffolding');
  const [volumeId, setVolumeId] = useState('artopedia-vol-01');
  const [mode, setMode] = useState<CmsResearchBatchJob['mode']>('structured_scaffold');
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const volumeRecords = useMemo(
    () =>
      (cmsState.researchRecords || []).filter(
        (r) => r.primaryVolumeId === volumeId || r.volumeIds.includes(volumeId)
      ),
    [cmsState.researchRecords, volumeId]
  );

  const toggleRecordSelection = (id: string) => {
    if (selectedRecordIds.includes(id)) {
      setSelectedRecordIds(selectedRecordIds.filter((x) => x !== id));
    } else if (selectedRecordIds.length < 10) {
      setSelectedRecordIds([...selectedRecordIds, id]);
    } else {
      onError('Controlled batch limit: select at most 10 research records per batch.');
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      const res = await artopediaCmsApi.createResearchBatch({
        name: batchName.trim(),
        volumeId,
        mode,
        recordIds: selectedRecordIds,
      });
      setSelectedRecordIds([]);
      await onMutated(
        `Created controlled research batch ${res.batch.id} with ${res.batch.recordIds.length} topic(s).`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to create research batch.');
    } finally {
      setBusy(false);
    }
  };

  const handleProcessNext = async (batch: CmsResearchBatchJob) => {
    try {
      setBusy(true);
      const res = await artopediaCmsApi.processNextBatchItem(batch.id);
      if (res.processed) {
        await onMutated(
          `Batch ${batch.id}: processed "${res.processed.title}" -> ${res.processed.status}.`
        );
      } else {
        await onMutated(`Batch ${batch.id} completed.`);
      }
    } catch (err: any) {
      onError(err?.message || 'Batch processing step failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePause = async (batch: CmsResearchBatchJob) => {
    try {
      setBusy(true);
      const next = batch.status === 'paused' ? 'in_progress' : 'paused';
      await artopediaCmsApi.updateResearchBatchStatus(batch.id, next);
      await onMutated(`Batch ${batch.id} set to ${next}.`);
    } catch (err: any) {
      onError(err?.message || 'Unable to update batch status.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          Controlled Research Batch Processing & External Service Status
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Processes one research topic at a time, saves each record independently between sessions, preserves source provenance, and never bypasses human academic review.
        </p>
      </div>

      {/* External Research Integrations Status Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 space-y-1">
        <div className="font-bold text-slate-900">External Research Integration Configuration</div>
        <div>
          Optional Gemini AI Research Agenda Assist:{' '}
          <span className="font-semibold text-slate-900">
            {cmsState.externalResearchStatus?.geminiConfigured
              ? 'Configured via server-side GEMINI_API_KEY (all AI outputs marked unverified until human source review)'
              : 'Not configured (GEMINI_API_KEY unset — Structured Research Scaffold mode operates 100% locally with zero fabricated data)'}
          </span>
        </div>
        <div className="text-slate-500">
          {cmsState.externalResearchStatus?.externalCataloguesNote}
        </div>
      </div>

      {/* Create Controlled Batch Form */}
      {canManageAssignments && (
        <form onSubmit={handleCreateBatch} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Queue New Controlled Small Batch (Max 10 Topics)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Batch Job Name *</label>
              <input
                type="text"
                required
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Encyclopedia Volume</label>
              <select
                value={volumeId}
                onChange={(e) => {
                  setVolumeId(e.target.value);
                  setSelectedRecordIds([]);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {volumes.map((v) => (
                  <option key={v.id} value={v.id}>
                    Vol. {String(v.order).padStart(2, '0')} — {v.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Processing Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as CmsResearchBatchJob['mode'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="structured_scaffold">Structured Research Scaffold (Deterministic, No AI)</option>
                <option
                  value="ai_assisted_outline"
                  disabled={!cmsState.externalResearchStatus?.geminiConfigured}
                >
                  Optional AI Research Questions Outline (Unverified)
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Select Topics ({selectedRecordIds.length}/10 selected)
              </span>
              {volumeRecords.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedRecordIds(volumeRecords.slice(0, 5).map((r) => r.id))}
                  className="text-xs font-semibold text-[#0A2566] hover:underline cursor-pointer"
                >
                  Select First 5 Volume Records
                </button>
              )}
            </div>
            {volumeRecords.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 border border-slate-200 rounded-lg">
                No research records registered for this volume yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto border border-slate-200 rounded-lg p-3">
                {volumeRecords.map((rec) => (
                  <label key={rec.id} className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedRecordIds.includes(rec.id)}
                      onChange={() => toggleRecordSelection(rec.id)}
                    />
                    <span className="truncate">
                      <span className="font-mono text-slate-500">{rec.id}</span> · {rec.title}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy || selectedRecordIds.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Controlled Batch Queue</span>
            </button>
          </div>
        </form>
      )}

      {/* Batch Jobs List */}
      <div className="space-y-4">
        {(cmsState.researchBatches || []).length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No batch queues created yet. Queue a small batch above to prepare structured 15-section research scaffolds one subject at a time.
          </div>
        ) : (
          cmsState.researchBatches.map((batch) => {
            const doneCount = batch.results.filter((r) => r.status !== 'queued').length;
            const hasQueued = batch.results.some((r) => r.status === 'queued');
            return (
              <div key={batch.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{batch.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span className="font-mono">{batch.id}</span>
                      <span className="mx-1.5">·</span>
                      <span>Mode: {batch.mode.replace(/_/g, ' ')}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono tabular-nums">
                        Progress: {doneCount}/{batch.recordIds.length}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>Status: {batch.status}</span>
                      <span className="mx-1.5">·</span>
                      <span>Created {formatAdminDateTime(batch.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {canManageAssignments && hasQueued && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleTogglePause(batch)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        {batch.status === 'paused' ? (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>
                    )}
                    {canDraft && hasQueued && (
                      <button
                        type="button"
                        disabled={busy || batch.status === 'paused'}
                        onClick={() => handleProcessNext(batch)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                      >
                        <StepForward className="h-3.5 w-3.5" />
                        <span>Process Next Subject (1 at a time)</span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {batch.results.map((item) => (
                    <div key={item.recordId} className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{item.title}</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="font-mono text-slate-500">{item.recordId}</span>
                        <div className="text-slate-600 mt-0.5">{item.message}</div>
                      </div>
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          item.status === 'completed'
                            ? 'text-emerald-700'
                            : item.status === 'error'
                            ? 'text-red-700'
                            : item.status === 'skipped_duplicate'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
