import type {
  QaBatchReportPayload,
  QaDefectRecord,
  QaLaunchChecklistItem,
  QaPassFailStatus,
  QaResolutionStatus,
  QaSeverity,
} from '../types/aoQaTypes';

export async function fetchQaBatchReport(): Promise<QaBatchReportPayload> {
  const res = await fetch('/api/admin/qa/report');
  if (!res.ok) {
    throw new Error('Unable to load QA Audit Report');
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
    headers: { 'Content-Type': 'application/json' },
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
    headers: { 'Content-Type': 'application/json' },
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update launch checklist item');
  }
  return data;
}

export async function downloadQaExport(format: 'markdown' | 'csv' | 'json'): Promise<void> {
  const res = await fetch(`/api/admin/qa/export?format=${encodeURIComponent(format)}`);
  if (!res.ok) {
    throw new Error('Failed to export QA report');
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
