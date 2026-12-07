import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileJson,
  History,
  Image as ImageIcon,
  ShieldAlert,
  Upload,
  XCircle,
} from 'lucide-react';
import type {
  ArtopediaJsonImportBatch,
  ArtopediaJsonImportDuplicateAction,
  ArtopediaJsonImportPreviewRecord,
  ArtopediaJsonImportPreviewReport,
} from '../../../types/artopediaCmsTypes';
import { AO_ART_DISCIPLINES } from '../../../data/aoArtDisciplines';
import {
  ARTOPEDIA_CONTENT_TYPE_LABELS,
  COUNTRY_RECORD_MAP,
} from '../../../data/artopediaDiscoveryHelpers';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { ArtopediaArtFormMedia } from '../../artopedia/ArtopediaArtFormMedia';

interface Props {
  initialHistory?: ArtopediaJsonImportBatch[];
  initialTab?: 'import' | 'history';
  onBackToList: () => void;
  onImportComplete: () => Promise<void>;
  onFilterDrafts?: (batchId?: string) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const TEMPLATE_JSON = {
  schema_version: '1.0',
  country: {
    name: 'India',
    iso_code: 'IN',
  },
  dataset: {
    title: 'Art Forms of India',
    description: 'A curated catalogue of notable artistic traditions associated with India.',
    language: 'en',
    prepared_date: '2026-12-03',
  },
  art_forms: [
    {
      art_form_name: 'Madhubani Painting',
      content_type: 'ART_FORM',
      alternative_names: ['Mithila Painting'],
      disciplines: ['Visual Art'],
      primary_country: 'India',
      other_countries: [],
      origin_region: 'Mithila region',
      description:
        'A traditional painting practice known for intricate patterns, bold outlines and colourful compositions.',
      visual_characteristics:
        'Geometric patterns, natural motifs, bold outlines and vibrant colours.',
      materials_and_techniques:
        'Traditional pigments and drawing surfaces, with techniques varying by practitioner and community.',
      cultural_significance:
        'Associated with regional cultural practices and artistic traditions of Mithila.',
      cover_image: {
        url: '',
        alt_text: 'Traditional Madhubani painting',
      },
      gallery_images: [],
      references: [],
      associated_artist_ids: [],
      status: 'draft',
    },
  ],
};

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const ArtopediaJsonImportPanel: React.FC<Props> = ({
  initialHistory,
  initialTab = 'import',
  onBackToList,
  onImportComplete,
  onFilterDrafts,
  onSuccess,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewSectionRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<'import' | 'history'>(initialTab);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(0);
  const [rawJsonText, setRawJsonText] = useState<string>('');
  const [showRawJson, setShowRawJson] = useState<boolean>(false);

  const [validating, setValidating] = useState<boolean>(false);
  const [executing, setExecuting] = useState<boolean>(false);
  const [previewReport, setPreviewReport] = useState<ArtopediaJsonImportPreviewReport | null>(null);
  const [showPreviewDetails, setShowPreviewDetails] = useState<boolean>(false);
  const [expandedIndices, setExpandedIndices] = useState<Record<number, boolean>>({});
  const [duplicateActions, setDuplicateActions] = useState<
    Record<number, ArtopediaJsonImportDuplicateAction>
  >({});
  const [confirmOverwritePublished, setConfirmOverwritePublished] = useState<boolean>(false);
  const [skipInvalidRecords, setSkipInvalidRecords] = useState<boolean>(true);
  const [lastBatchResult, setLastBatchResult] = useState<ArtopediaJsonImportBatch | null>(null);

  const [history, setHistory] = useState<ArtopediaJsonImportBatch[]>(initialHistory || []);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(!initialHistory);
  const [inspectedBatch, setInspectedBatch] = useState<ArtopediaJsonImportBatch | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await artopediaCmsApi.getCountryJsonImportHistory();
      setHistory(res.history || []);
    } catch (err: any) {
      onError(err?.message || 'Unable to load JSON import history.');
    } finally {
      setLoadingHistory(false);
    }
  }, [onError]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDownloadTemplate = () => {
    const jsonString = JSON.stringify(TEMPLATE_JSON, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'artopedia-country-template-IN.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onSuccess('Downloaded Country-wise Artopedia JSON template.');
  };

  const handleSelectedFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.json')) {
      onError('Only .json files are accepted for Country-wise Data Import.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onError('JSON file exceeds the 2 MB maximum upload size.');
      return;
    }
    try {
      const text = await file.text();
      setFileName(file.name);
      setFileSizeBytes(file.size);
      setRawJsonText(text);
      setPreviewReport(null);
      setShowPreviewDetails(false);
      setLastBatchResult(null);
      setDuplicateActions({});
      setConfirmOverwritePublished(false);
      setExpandedIndices({});
      onSuccess(`Loaded "${file.name}". Click "Validate JSON" or "Preview Import" to inspect.`);
    } catch {
      onError('Unable to read the selected JSON file.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) handleSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const runValidation = async (openPreviewAfter: boolean): Promise<ArtopediaJsonImportPreviewReport | null> => {
    if (!rawJsonText.trim()) {
      onError('Please upload a .json country dataset file first.');
      return null;
    }
    setValidating(true);
    try {
      const res = await artopediaCmsApi.validateCountryJsonImport({ rawJson: rawJsonText });
      const report = res.report;
      setPreviewReport(report);
      setLastBatchResult(null);

      // Initialize default duplicate resolution actions ('skip')
      const defaults: Record<number, ArtopediaJsonImportDuplicateAction> = {};
      report.records.forEach((rec) => {
        if (rec.duplicateMatch) {
          defaults[rec.index] = duplicateActions[rec.index] || 'skip';
        }
      });
      setDuplicateActions(defaults);

      if (openPreviewAfter) {
        setShowPreviewDetails(true);
        setTimeout(() => {
          previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }

      if (!report.validJson || report.topLevelIssues.some((i) => i.severity === 'error')) {
        onError('Validation found blocking errors in the JSON dataset. Review details below.');
      } else if (report.summary.invalidRecords > 0) {
        onError(
          `Validation completed with ${report.summary.invalidRecords} invalid record(s). Review errors before confirming.`
        );
      } else {
        onSuccess(
          `Validated ${report.summary.totalArtForms} art form(s) for ${report.country.commonName || report.country.name}.`
        );
      }
      return report;
    } catch (err: any) {
      onError(err?.message || 'Failed to validate JSON dataset.');
      return null;
    } finally {
      setValidating(false);
    }
  };

  const publishedOverwriteTargets = useMemo(() => {
    if (!previewReport) return [];
    return previewReport.records.filter(
      (rec) =>
        rec.isValid &&
        rec.duplicateMatch &&
        rec.duplicateMatch.existingStatus === 'published' &&
        (duplicateActions[rec.index] || 'skip') === 'update_existing'
    );
  }, [previewReport, duplicateActions]);

  const actionableCount = useMemo(() => {
    if (!previewReport) return 0;
    return previewReport.records.filter((rec) => {
      if (!rec.isValid) return false;
      if (!rec.duplicateMatch) return true;
      const act = duplicateActions[rec.index] || 'skip';
      return act === 'update_existing';
    }).length;
  }, [previewReport, duplicateActions]);

  const handleConfirmImport = async () => {
    if (!rawJsonText.trim()) {
      onError('Upload and validate a .json file before confirming import.');
      return;
    }

    let report = previewReport;
    if (!report) {
      report = await runValidation(true);
      if (!report) return;
    }

    if (!report.validJson || report.topLevelIssues.some((i) => i.severity === 'error')) {
      onError('Cannot import while top-level JSON, schema version, or country errors exist.');
      return;
    }

    if (!skipInvalidRecords && report.summary.invalidRecords > 0) {
      onError('Resolve invalid records or enable "Skip invalid records" before confirming.');
      return;
    }

    if (publishedOverwriteTargets.length > 0 && !confirmOverwritePublished) {
      onError(
        'Please explicitly check the confirmation box before updating existing published records.'
      );
      return;
    }

    setExecuting(true);
    try {
      const res = await artopediaCmsApi.executeCountryJsonImport({
        rawJson: rawJsonText,
        fileName: fileName || 'country-import.json',
        duplicateActions,
        confirmOverwritePublished,
        skipInvalidRecords,
      });

      setLastBatchResult(res.batch);
      setPreviewReport(res.preview);
      setShowPreviewDetails(true);
      await loadHistory();
      await onImportComplete();

      onSuccess(
        `Batch ${res.batch.id}: ${res.batch.importedCount} imported as Draft, ${res.batch.updatedCount} updated, ${res.batch.skippedCount} skipped, ${res.batch.failedCount} failed.`
      );
    } catch (err: any) {
      onError(err?.message || 'Country JSON import failed.');
    } finally {
      setExecuting(false);
    }
  };

  const toggleInspectRecord = (idx: number) => {
    setExpandedIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Gather all flattened validation errors (top-level + per-record) for clear inspection
  const allValidationIssues = useMemo(() => {
    if (!previewReport) return [];
    const list = [...previewReport.topLevelIssues];
    previewReport.records.forEach((rec) => {
      list.push(...rec.issues);
    });
    return list;
  }, [previewReport]);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-[#0E7490]" />
            <h2 className="text-lg font-bold text-slate-900">
              Country-wise JSON Data Import
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Upload a structured country dataset (`.json`), validate against ArtistOcean&apos;s
            Country &amp; Art Discipline masters, inspect duplicates, and import safely as Drafts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON Template</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'history' ? 'import' : 'history')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              activeTab === 'history'
                ? 'border-[#0B1E38] bg-[#0B1E38] text-white'
                : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Import History ({history.length})</span>
          </button>
          <button
            type="button"
            onClick={onBackToList}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Back to Art Forms Manager
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('import')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'import'
              ? 'bg-[#0B1E38] text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          1. Upload, Validate &amp; Import JSON
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('history');
            loadHistory();
          }}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'history'
              ? 'bg-[#0B1E38] text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          2. Import History ({history.length})
        </button>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: UPLOAD / VALIDATE / PREVIEW / CONFIRM                      */}
      {/* ================================================================= */}
      {activeTab === 'import' && (
        <div className="space-y-5">
          {/* Upload Dropzone Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragActive(false);
              }}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[#0E7490] bg-cyan-50/50'
                  : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
              }`}
            >
              <Upload className="h-8 w-8 text-[#0E7490] mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-900">
                Drag and drop a Country JSON dataset here, or browse your computer
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Accepts <code className="font-mono text-slate-700">.json</code> files only (max 2 MB) following
                schema_version 1.0. Records resolve name from{' '}
                <code className="font-mono text-slate-700">art_form_name</code> or{' '}
                <code className="font-mono text-slate-700">name</code>, and optional{' '}
                <code className="font-mono text-slate-700">content_type</code> accepts{' '}
                <code className="font-mono text-slate-700">ART_FORM</code> (default) or{' '}
                <code className="font-mono text-slate-700">CREATIVE_FIELD</code>. Valid ArtistOcean Art Disciplines:{' '}
                <span className="font-medium text-slate-700">
                  {AO_ART_DISCIPLINES.map((d) => d.name).join(', ')}
                </span>
                .
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Select .json File</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </label>

                {fileName && (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800">
                    <FileJson className="h-3.5 w-3.5 text-[#0E7490]" />
                    <span className="font-semibold">{fileName}</span>
                    <span className="text-slate-400">
                      ({Math.max(1, Math.round(fileSizeBytes / 1024))} KB)
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRawJson((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {showRawJson ? 'Hide Raw JSON Editor' : 'Inspect / Paste Raw JSON'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={validating || executing || !rawJsonText.trim()}
                  onClick={() => runValidation(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B1E38] bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0B1E38] cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{validating ? 'Validating…' : 'Validate JSON'}</span>
                </button>

                <button
                  type="button"
                  disabled={validating || executing || !rawJsonText.trim()}
                  onClick={() => runValidation(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E7490] bg-cyan-50 hover:bg-cyan-100 px-4 py-2 text-xs font-semibold text-[#0E7490] cursor-pointer disabled:opacity-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Preview Import</span>
                </button>

                <button
                  type="button"
                  disabled={
                    executing ||
                    validating ||
                    !previewReport ||
                    !previewReport.canConfirmImport ||
                    (!skipInvalidRecords && previewReport.summary.invalidRecords > 0) ||
                    (publishedOverwriteTargets.length > 0 && !confirmOverwritePublished)
                  }
                  onClick={handleConfirmImport}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {executing
                      ? 'Importing…'
                      : `Confirm Import (${actionableCount} Record${actionableCount === 1 ? '' : 's'})`}
                  </span>
                </button>
              </div>
            </div>

            {showRawJson && (
              <div className="space-y-1.5 border-t border-slate-200 pt-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Raw Country JSON Payload
                </label>
                <textarea
                  rows={10}
                  value={rawJsonText}
                  onChange={(e) => {
                    setRawJsonText(e.target.value);
                    setPreviewReport(null);
                  }}
                  placeholder="Paste or inspect the country JSON dataset here…"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>
            )}
          </div>

          {/* Batch Execution Outcome Banner (after Confirm Import) */}
          {lastBatchResult && (
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                lastBatchResult.status === 'failed'
                  ? 'border-red-300 bg-red-50'
                  : lastBatchResult.status === 'partial'
                  ? 'border-amber-300 bg-amber-50'
                  : 'border-emerald-300 bg-emerald-50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Import Batch Executed · {lastBatchResult.id}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {lastBatchResult.countryFlag} {lastBatchResult.countryName} —{' '}
                    {lastBatchResult.batchName}
                  </h3>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Imported by {lastBatchResult.importedByName} on{' '}
                    {formatDateTime(lastBatchResult.importedAt)} · All new entries saved as{' '}
                    <strong>Draft</strong>.
                  </p>
                </div>
                {onFilterDrafts && (
                  <button
                    type="button"
                    onClick={() => onFilterDrafts(lastBatchResult.id)}
                    className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Review Imported Drafts in Manager
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="rounded-lg bg-white/90 border border-slate-200 p-2.5">
                  <div className="text-[11px] text-slate-500">Imported (Draft)</div>
                  <div className="text-lg font-bold text-emerald-700">
                    {lastBatchResult.importedCount}
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 border border-slate-200 p-2.5">
                  <div className="text-[11px] text-slate-500">Updated Existing</div>
                  <div className="text-lg font-bold text-[#0E7490]">
                    {lastBatchResult.updatedCount}
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 border border-slate-200 p-2.5">
                  <div className="text-[11px] text-slate-500">Skipped</div>
                  <div className="text-lg font-bold text-slate-700">
                    {lastBatchResult.skippedCount}
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 border border-slate-200 p-2.5">
                  <div className="text-[11px] text-slate-500">Manual Review</div>
                  <div className="text-lg font-bold text-amber-700">
                    {lastBatchResult.manualReviewCount}
                  </div>
                </div>
                <div className="rounded-lg bg-white/90 border border-slate-200 p-2.5">
                  <div className="text-[11px] text-slate-500">Failed</div>
                  <div className="text-lg font-bold text-red-700">
                    {lastBatchResult.failedCount}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
                {lastBatchResult.outcomes.map((o) => (
                  <div
                    key={`${o.index}-${o.artFormName}`}
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="font-semibold text-slate-900">{o.artFormName}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600">{o.message}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          o.outcome === 'imported' || o.outcome === 'updated'
                            ? 'bg-emerald-100 text-emerald-800'
                            : o.outcome === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {o.outcome.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VALIDATION REPORT & IMPORT PREVIEW                              */}
          {/* =============================================================== */}
          {previewReport && (
            <div ref={previewSectionRef} className="space-y-4">
              {/* Country Banner + KPI Breakdown */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#0E7490]">
                      Validation &amp; Import Preview
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {previewReport.country.flag && (
                        <span className="text-3xl leading-none" aria-hidden="true">
                          {previewReport.country.flag}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-slate-900">
                        {previewReport.country.commonName ||
                          previewReport.country.name ||
                          'Unmatched Country'}
                      </h3>
                      {previewReport.country.isoCode && (
                        <span className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs font-mono text-slate-700">
                          {previewReport.country.isoCode.toUpperCase()}
                        </span>
                      )}
                      {previewReport.country.matchedId ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Matched Country Master</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Unrecognised Country</span>
                        </span>
                      )}
                    </div>
                    {previewReport.dataset.title && (
                      <p className="text-xs text-slate-600">
                        {previewReport.dataset.title}
                        {previewReport.dataset.preparedDate
                          ? ` · Prepared ${previewReport.dataset.preparedDate}`
                          : ''}
                        {previewReport.dataset.language
                          ? ` · Language: ${previewReport.dataset.language}`
                          : ''}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPreviewDetails((v) => !v)}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    {showPreviewDetails
                      ? 'Collapse Record Inspector'
                      : `Inspect ${previewReport.records.length} Record(s)`}
                  </button>
                </div>

                {/* Required Preview Summary Counts */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] text-slate-500">Total Detected</div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                      {previewReport.summary.totalArtForms}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                    <div className="text-[11px] text-emerald-800">New Records</div>
                    <div className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                      {previewReport.summary.newRecords}
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <div className="text-[11px] text-amber-800">Possible Duplicates</div>
                    <div className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
                      {previewReport.summary.possibleDuplicates}
                    </div>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50/70 p-3">
                    <div className="text-[11px] text-red-800">Invalid Records</div>
                    <div className="text-xl font-bold text-red-700 tabular-nums mt-0.5">
                      {previewReport.summary.invalidRecords}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="text-[11px] text-slate-500">Missing Images</div>
                    <div className="text-xl font-bold text-slate-800 tabular-nums mt-0.5">
                      {previewReport.summary.missingImages}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="text-[11px] text-slate-500">Missing Descriptions</div>
                    <div className="text-xl font-bold text-slate-800 tabular-nums mt-0.5">
                      {previewReport.summary.missingDescriptions}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="text-[11px] text-slate-500">Invalid Disciplines</div>
                    <div className="text-xl font-bold text-red-700 tabular-nums mt-0.5">
                      {previewReport.summary.invalidDisciplinesCount}
                    </div>
                  </div>
                </div>

                {/* Discipline-wise Record Counts */}
                {previewReport.summary.disciplineCounts.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">
                      Discipline-wise Record Counts (Matched ArtistOcean Art Disciplines)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {previewReport.summary.disciplineCounts.map((dc) => (
                        <span
                          key={dc.disciplineId}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                        >
                          <span>{dc.disciplineName}</span>
                          <span className="rounded bg-[#0B1E38] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                            {dc.count}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* All Validation Issues List (Art-form Name + JSON Field) */}
                {allValidationIssues.length > 0 && (
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 text-xs font-bold text-slate-800">
                      Validation Diagnostics ({allValidationIssues.length})
                    </div>
                    <div className="divide-y divide-slate-200 max-h-60 overflow-y-auto">
                      {allValidationIssues.map((issue, i) => (
                        <div
                          key={`${issue.index}-${issue.field}-${i}`}
                          className={`px-3.5 py-2 flex flex-wrap items-start justify-between gap-2 text-xs ${
                            issue.severity === 'error' ? 'bg-red-50/60' : 'bg-amber-50/40'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-bold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                                  issue.severity === 'error'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {issue.severity}
                              </span>
                              <span className="font-semibold text-slate-900">
                                {issue.artFormName}
                              </span>
                              <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] font-mono text-[#0E7490]">
                                {issue.field}
                              </code>
                            </div>
                            <div className="text-slate-700">{issue.message}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safeguard Controls Before Confirming */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                  {previewReport.summary.invalidRecords > 0 && (
                    <label className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skipInvalidRecords}
                        onChange={(e) => setSkipInvalidRecords(e.target.checked)}
                        className="accent-[#0B1E38]"
                      />
                      <span>
                        Skip invalid record(s) during execution and report them in Import History
                        ({previewReport.summary.invalidRecords} invalid)
                      </span>
                    </label>
                  )}

                  {publishedOverwriteTargets.length > 0 && (
                    <label className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={confirmOverwritePublished}
                        onChange={(e) => setConfirmOverwritePublished(e.target.checked)}
                        className="mt-0.5 accent-red-700"
                      />
                      <span>
                        <strong>Confirm Published Record Overwrite:</strong> You selected
                        &ldquo;Update Existing&rdquo; for {publishedOverwriteTargets.length}{' '}
                        published record(s) (
                        {publishedOverwriteTargets
                          .map((t) => t.duplicateMatch?.existingName)
                          .join(', ')}
                        ). Check to explicitly authorise updating live published entries.
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Per-Record Inspection & Duplicate Resolution */}
              {(showPreviewDetails || previewReport.records.length > 0) && (
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Detected Records ({previewReport.records.length})
                      </h4>
                      <p className="text-xs text-slate-600">
                        Inspect individual records and choose how to handle any detected duplicates.
                        {typeof previewReport.summary.artFormsCount === 'number' &&
                        typeof previewReport.summary.creativeFieldsCount === 'number'
                          ? ` (${previewReport.summary.artFormsCount} Art Form${
                              previewReport.summary.artFormsCount === 1 ? '' : 's'
                            }, ${previewReport.summary.creativeFieldsCount} Creative Field${
                              previewReport.summary.creativeFieldsCount === 1 ? '' : 's'
                            })`
                          : ''}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1">
                      Default Status on Import: Draft
                    </span>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {previewReport.records.map((rec: ArtopediaJsonImportPreviewRecord) => {
                      const expanded = Boolean(expandedIndices[rec.index]);
                      const currentAction = duplicateActions[rec.index] || 'skip';
                      const countryBadges = rec.matchedCountryIds
                        .map((cid) => COUNTRY_RECORD_MAP[cid])
                        .filter(Boolean)
                        .map((c) => `${c.flag} ${c.commonName}`)
                        .join(', ');

                      return (
                        <div key={`${rec.index}-${rec.artFormName}`} className="p-4 space-y-3">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className="h-16 w-24 rounded-lg overflow-hidden border border-slate-200 bg-[#ECE8E0] shrink-0">
                                {rec.coverImage.url ? (
                                  <ArtopediaArtFormMedia
                                    src={rec.coverImage.url}
                                    alt={rec.coverImage.altText}
                                    title={rec.artFormName}
                                  />
                                ) : (
                                  <div className="h-full w-full flex flex-col items-center justify-center text-[10px] text-slate-500 p-1 text-center">
                                    <ImageIcon className="h-4 w-4 mb-0.5 text-slate-400" />
                                    <span>
                                      {rec.coverImage.imageStatus === 'search_query'
                                        ? 'Image Brief'
                                        : 'No Image'}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-mono text-slate-400">
                                    #{rec.index + 1}
                                  </span>
                                  <h5 className="text-sm font-bold text-slate-900">
                                    {rec.artFormName}
                                  </h5>
                                  <span
                                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                                      rec.contentType === 'CREATIVE_FIELD'
                                        ? 'border-[#0E7490]/30 bg-cyan-50 text-[#0E7490]'
                                        : 'border-slate-200 bg-slate-50 text-slate-700'
                                    }`}
                                  >
                                    {ARTOPEDIA_CONTENT_TYPE_LABELS[rec.contentType || 'ART_FORM']}
                                  </span>
                                  {rec.isValid ? (
                                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                      <CheckCircle2 className="h-3 w-3" />
                                      Valid
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-800">
                                      <XCircle className="h-3 w-3" />
                                      Invalid
                                    </span>
                                  )}
                                  {rec.duplicateMatch && (
                                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                      <AlertTriangle className="h-3 w-3" />
                                      Possible Duplicate
                                    </span>
                                  )}
                                  {rec.coverImage.imageStatus === 'search_query' ? (
                                    <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] text-amber-800">
                                      Search query / visual brief (no URL)
                                    </span>
                                  ) : (
                                    rec.hasMissingImage && (
                                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                                        Missing image
                                      </span>
                                    )
                                  )}
                                  {rec.descriptionSource && rec.descriptionSource !== 'description' && (
                                    <span className="rounded bg-cyan-50 border border-cyan-200 px-2 py-0.5 text-[11px] font-medium text-[#0E7490]">
                                      Description via {rec.descriptionSource}
                                    </span>
                                  )}
                                </div>

                                {rec.alternativeNames.length > 0 && (
                                  <div className="text-xs text-slate-500">
                                    Also known as: {rec.alternativeNames.join(', ')}
                                  </div>
                                )}

                                <div className="text-xs text-slate-700">
                                  <span className="font-medium">Countries:</span>{' '}
                                  {countryBadges || 'None matched'}
                                  {rec.originRegion ? ` · Region: ${rec.originRegion}` : ''}
                                </div>

                                <div className="text-xs text-[#0E7490] font-medium">
                                  Disciplines:{' '}
                                  {rec.matchedDisciplineNames.length > 0
                                    ? rec.matchedDisciplineNames.join(' · ')
                                    : 'None matched'}
                                  {rec.invalidDisciplines.length > 0 && (
                                    <span className="text-red-700 ml-2">
                                      (Unrecognised: {rec.invalidDisciplines.join(', ')})
                                    </span>
                                  )}
                                </div>

                                {((rec.associatedArtistIds && rec.associatedArtistIds.length > 0) ||
                                  (rec.invalidArtistIds && rec.invalidArtistIds.length > 0)) && (
                                  <div className="text-xs text-slate-700">
                                    <span className="font-medium">Associated Artists:</span>{' '}
                                    {rec.associatedArtistIds && rec.associatedArtistIds.length > 0
                                      ? rec.associatedArtistIds.join(', ')
                                      : 'None matched'}
                                    {rec.invalidArtistIds && rec.invalidArtistIds.length > 0 && (
                                      <span className="text-red-700 ml-2">
                                        (Invalid IDs: {rec.invalidArtistIds.join(', ')})
                                      </span>
                                    )}
                                  </div>
                                )}

                                <p className="text-xs text-slate-600 line-clamp-2">
                                  {rec.description || '(No description provided)'}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleInspectRecord(rec.index)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                {expanded ? (
                                  <>
                                    <ChevronUp className="h-3.5 w-3.5" />
                                    <span>Hide Fields</span>
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="h-3.5 w-3.5" />
                                    <span>Inspect Record</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Duplicate Resolution Banner */}
                          {rec.duplicateMatch && (
                            <div className="rounded-lg border border-amber-300 bg-amber-50/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="text-xs text-amber-950 space-y-0.5">
                                <div className="font-bold flex items-center gap-1.5">
                                  <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
                                  <span>
                                    Matches existing record &ldquo;{rec.duplicateMatch.existingName}
                                    &rdquo; ({rec.duplicateMatch.existingStatus})
                                  </span>
                                </div>
                                <div className="text-amber-900">
                                  Match reason: {rec.duplicateMatch.matchReason.replace(/_/g, ' ')} (
                                  &ldquo;{rec.duplicateMatch.matchedTerm}&rdquo;)
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDuplicateActions((prev) => ({
                                      ...prev,
                                      [rec.index]: 'skip',
                                    }))
                                  }
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                                    currentAction === 'skip'
                                      ? 'bg-[#0B1E38] border-[#0B1E38] text-white'
                                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  Skip
                                </button>
                                {rec.duplicateMatch.matchReason !== 'batch_duplicate' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDuplicateActions((prev) => ({
                                        ...prev,
                                        [rec.index]: 'update_existing',
                                      }))
                                    }
                                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                                      currentAction === 'update_existing'
                                        ? 'bg-[#0E7490] border-[#0E7490] text-white'
                                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    Update Existing
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDuplicateActions((prev) => ({
                                      ...prev,
                                      [rec.index]: 'review_manually',
                                    }))
                                  }
                                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                                    currentAction === 'review_manually'
                                      ? 'bg-amber-700 border-amber-700 text-white'
                                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  Review Manually
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Record-level Issues */}
                          {rec.issues.length > 0 && (
                            <div className="space-y-1">
                              {rec.issues.map((iss, idx) => (
                                <div
                                  key={`${iss.field}-${idx}`}
                                  className={`rounded px-2.5 py-1.5 text-xs ${
                                    iss.severity === 'error'
                                      ? 'bg-red-50 text-red-900 border border-red-200'
                                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                                  }`}
                                >
                                  <strong className="font-mono">{iss.field}:</strong> {iss.message}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Expanded Full JSON Field Inspector */}
                          {expanded && (
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div>
                                <div className="font-semibold text-slate-700">Content Type</div>
                                <div className="text-slate-600 mt-0.5">
                                  {ARTOPEDIA_CONTENT_TYPE_LABELS[rec.contentType || 'ART_FORM']} (
                                  <code className="font-mono">{rec.contentType || 'ART_FORM'}</code>
                                  {rec.contentTypeProvided === false ? ' — defaulted' : ''})
                                </div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-700">Resolved Name Field</div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.artFormName}
                                  {rec.nameSource ? (
                                    <span className="ml-1.5 text-slate-500">
                                      (from <code className="font-mono">{rec.nameSource}</code>)
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              {rec.shortDescription && (
                                <div className="md:col-span-2">
                                  <div className="font-semibold text-slate-700">
                                    Short Description
                                    {rec.descriptionSource
                                      ? ` (Primary description resolved from ${rec.descriptionSource})`
                                      : ''}
                                  </div>
                                  <div className="text-slate-600 mt-0.5">
                                    {rec.shortDescription}
                                  </div>
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-slate-700">
                                  Visual Characteristics / How It Looks
                                </div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.visualCharacteristics || '—'}
                                </div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-700">
                                  Materials &amp; Techniques
                                </div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.materialsAndTechniques || '—'}
                                </div>
                              </div>
                              <div className="md:col-span-2">
                                <div className="font-semibold text-slate-700">
                                  Cultural Significance / Themes &amp; Meaning
                                </div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.culturalSignificance || '—'}
                                </div>
                              </div>
                              {rec.bodyContent?.overview &&
                                rec.bodyContent.overview !== rec.description && (
                                  <div className="md:col-span-2">
                                    <div className="font-semibold text-slate-700">
                                      Body Content · Overview
                                    </div>
                                    <div className="text-slate-600 mt-0.5">
                                      {rec.bodyContent.overview}
                                    </div>
                                  </div>
                                )}
                              {(rec.regionalVariations || rec.bodyContent?.regionalContext) && (
                                <div className="md:col-span-2">
                                  <div className="font-semibold text-slate-700">
                                    Regional Context
                                  </div>
                                  <div className="text-slate-600 mt-0.5">
                                    {rec.regionalVariations || rec.bodyContent?.regionalContext}
                                  </div>
                                </div>
                              )}
                              {rec.bodyContent?.learningNote && (
                                <div className="md:col-span-2">
                                  <div className="font-semibold text-slate-700">
                                    Learning Note
                                  </div>
                                  <div className="text-slate-600 mt-0.5">
                                    {rec.bodyContent.learningNote}
                                  </div>
                                </div>
                              )}
                              {(rec.coverImage.searchQuery || rec.coverImage.visualBrief) && (
                                <div className="md:col-span-2">
                                  <div className="font-semibold text-slate-700">
                                    Cover Image Search Query / Visual Brief
                                  </div>
                                  <div className="text-slate-600 mt-0.5">
                                    {rec.coverImage.searchQuery || rec.coverImage.visualBrief}
                                  </div>
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-slate-700">Gallery Images</div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.galleryImages.length} image(s)
                                </div>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-700">References</div>
                                <div className="text-slate-600 mt-0.5">
                                  {rec.references.length > 0
                                    ? rec.references.map((r) => r.title).join('; ')
                                    : '0 reference(s)'}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: IMPORT HISTORY                                             */}
      {/* ================================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Country JSON Import History</h3>
                <p className="text-xs text-slate-600">
                  Traceable audit record of all Country-wise JSON imports into Artopedia.
                </p>
              </div>
              <button
                type="button"
                onClick={loadHistory}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Refresh
              </button>
            </div>

            {loadingHistory ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Loading import history…
              </div>
            ) : history.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <div className="text-sm font-semibold text-slate-800">No imports recorded yet</div>
                <p className="text-xs text-slate-500">
                  Upload and confirm a Country JSON file to create your first traceable import batch.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Import Batch</th>
                      <th className="px-4 py-2.5 font-semibold">Country</th>
                      <th className="px-4 py-2.5 font-semibold">File Name</th>
                      <th className="px-4 py-2.5 font-semibold">Import Date</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Total</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Imported</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Skipped</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Failed</th>
                      <th className="px-4 py-2.5 font-semibold">Administrator</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {history.map((batch) => {
                      const successTotal = batch.importedCount + batch.updatedCount;
                      const isInspected = inspectedBatch?.id === batch.id;
                      return (
                        <tr key={batch.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">{batch.batchName}</div>
                            <div className="text-[11px] font-mono text-slate-400">{batch.id}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-800">
                            {batch.countryFlag} {batch.countryName}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-700">{batch.fileName}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                            {formatDateTime(batch.importedAt)}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums">
                            {batch.totalRecords}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-700 tabular-nums">
                            {successTotal}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-amber-700 tabular-nums">
                            {batch.skippedCount}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-red-700 tabular-nums">
                            {batch.failedCount}
                          </td>
                          <td className="px-4 py-3 text-slate-700">{batch.importedByName}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setInspectedBatch(isInspected ? null : batch)
                              }
                              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#0B1E38] cursor-pointer"
                            >
                              {isInspected ? 'Close' : 'Inspect'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Inspected Batch Report Detail */}
          {inspectedBatch && (
            <div className="rounded-xl border border-[#0B1E38]/30 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-slate-500">{inspectedBatch.id}</div>
                  <h4 className="text-base font-bold text-slate-900">
                    {inspectedBatch.countryFlag} {inspectedBatch.batchName} — Full Import Report
                  </h4>
                  <p className="text-xs text-slate-600">
                    File: <code>{inspectedBatch.fileName}</code> · Dataset:{' '}
                    {inspectedBatch.datasetTitle} · Admin: {inspectedBatch.importedByName} (
                    {inspectedBatch.importedByEmail})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedBatch(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Close Report
                </button>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {inspectedBatch.outcomes.map((o) => (
                  <div
                    key={`${o.index}-${o.artFormName}`}
                    className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{o.artFormName}</span>
                      {o.recordId && (
                        <span className="ml-2 font-mono text-[11px] text-slate-400">
                          ({o.recordId})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600">{o.message}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          o.outcome === 'imported' || o.outcome === 'updated'
                            ? 'bg-emerald-100 text-emerald-800'
                            : o.outcome === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {o.outcome.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
