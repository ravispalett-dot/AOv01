import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import {
  CMS_ROLE_META,
  type CmsBootstrapPayload,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { SimpleArtopediaAdmin } from './SimpleArtopediaAdmin';

interface Props {
  onOpenPublicEncyclopedia?: () => void;
}

export const ArtopediaCmsShell: React.FC<Props> = ({ onOpenPublicEncyclopedia }) => {
  const [cmsState, setCmsState] = useState<CmsBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const showSuccess = useCallback((text: string) => {
    setNotice({ kind: 'success', text });
  }, []);

  const showError = useCallback((text: string) => {
    setNotice({ kind: 'error', text });
  }, []);

  const fetchFullState = useCallback(async () => {
    try {
      const payload = await artopediaCmsApi.getState();
      setCmsState(payload);
    } catch (err: any) {
      showError(err?.message || 'Unable to load Artopedia catalogue data.');
    }
  }, [showError]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const payload = await artopediaCmsApi.getState();
        if (active) setCmsState(payload);
      } catch (err: any) {
        if (active) showError(err?.message || 'Unable to connect to Artopedia server.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showError]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Loading Artopedia Art Forms Manager…
      </div>
    );
  }

  if (!cmsState) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4">
        <div className="text-sm font-semibold text-slate-900">
          Unable to load Artopedia catalogue right now
        </div>
        {notice && (
          <p className="text-xs text-red-700">{notice.text}</p>
        )}
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchFullState().finally(() => setLoading(false));
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry Loading Data</span>
        </button>
      </div>
    );
  }

  const actor = cmsState.currentUser;

  return (
    <div className="space-y-5">
      {/* Contextual Top Bar */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-[#0B1E38]" />
            <span className="font-semibold text-slate-900">Artopedia Admin Console</span>
            <span>·</span>
            <span>{actor.name}</span>
            <span>·</span>
            <span className="font-semibold text-[#0A2566]">{CMS_ROLE_META[actor.role].label}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onOpenPublicEncyclopedia && (
            <button
              type="button"
              onClick={onOpenPublicEncyclopedia}
              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
            >
              View Public Artopedia
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            notice.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <SimpleArtopediaAdmin
        initialArtForms={cmsState.artFormsCatalog}
        initialImportHistory={cmsState.importHistory}
        onRefreshState={fetchFullState}
        onSuccess={showSuccess}
        onError={showError}
        onOpenPublicEncyclopedia={onOpenPublicEncyclopedia}
      />
    </div>
  );
};
