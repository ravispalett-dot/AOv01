import type {
  QaBatchReportPayload,
  QaDefectRecord,
  QaLaunchChecklistItem,
  QaPassFailStatus,
  QaResolutionStatus,
  QaSeverity,
} from '../types/aoQaTypes';
import { getPlatformAdminToken } from './aoAuthApi';

function buildAdminHeaders(includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getPlatformAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchQaBatchReport(): Promise<QaBatchReportPayload> {
  const res = await fetch('/api/admin/qa/report', {
    headers: buildAdminHeaders(false),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Administrator sign-in is required to load the QA Audit Report.');
  }
  return res.json();
}

export async function createQaDefect(payload: {
  module: string;
  feature: string;
  testScenario: string;
  expectedResult: string;
  actualResult: string;
  passFailStatus: QaPassFailStatus;
  defectDescription: string;
  severity: QaSeverity;
  evidenceOrErrorDetails: string;
  assignedOwner: string;
  resolutionStatus: QaResolutionStatus;
}): Promise<{ defect: QaDefectRecord; report: QaBatchReportPayload }> {
  const res = await fetch('/api/admin/qa/defects', {
    method: 'POST',
    headers: buildAdminHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to create QA defect');
  }
  return data;
}

export async function updateQaDefectStatus(
  id: string,
  resolutionStatus: QaResolutionStatus,
  retestNotes?: string
): Promise<{ defect: QaDefectRecord; report: QaBatchReportPayload }> {
  const res = await fetch(`/api/admin/qa/defects/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: buildAdminHeaders(true),
    body: JSON.stringify({ resolutionStatus, retestNotes }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update defect status');
  }
  return data;
}

export async function updateQaLaunchChecklistItem(
  id: string,
  payload: {
    completed: boolean;
    verifiedBy: string;
    verificationNote: string;
  }
): Promise<{ item: QaLaunchChecklistItem; report: QaBatchReportPayload }> {
  const res = await fetch(`/api/admin/qa/checklist/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildAdminHeaders(true),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update launch checklist item');
  }
  return data;
}

export async function downloadQaExport(format: 'markdown' | 'csv' | 'json'): Promise<void> {
  const res = await fetch(`/api/admin/qa/export?format=${encodeURIComponent(format)}`, {
    headers: buildAdminHeaders(false),
  });
  if (!res.ok) {
    throw new Error('Administrator authorization required to export QA report');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const ext = format === 'markdown' ? 'md' : format;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    format === 'csv'
      ? 'artistocean-qa-defects.csv'
      : `artistocean-final-qa-report.${ext}`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
