import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

/** Stays on screen while one of the user's profiles is missing from the cloud, with a way to fix it. */
export const UnsavedProfileBanner: React.FC<{ aboveBottomNav: boolean }> = ({ aboveBottomNav }) => {
  const { unsavedProfiles, retryUnsavedProfile, dismissUnsavedProfile } = useApp();
  const [isSaving, setIsSaving] = useState(false);
  const item = unsavedProfiles[0];
  if (!item) return null;

  const name = item.profile.artistName || item.profile.name;
  const needsConfirmation = item.reason === 'unconfirmed';

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await retryUnsavedProfile(item.profile.id);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="alert"
      className={`fixed ${
        aboveBottomNav ? 'bottom-[76px] md:bottom-6' : 'bottom-5 md:bottom-6'
      } left-4 right-4 sm:right-auto sm:left-6 z-[120] sm:max-w-sm rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 shadow-lg`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-amber-950">
          <p className="font-bold">
            {needsConfirmation ? `"${name}" is not published` : `"${name}" is not saved online yet`}
          </p>
          <p className="mt-0.5">
            {needsConfirmation
              ? 'This profile exists only on this device. Publish it so others can see it.'
              : item.reason === 'signedOut'
              ? 'It is only on this device. Sign in with your mobile number or Google to save it.'
              : 'Your latest changes are only on this device. Check your connection and try again.'}
          </p>
          <div className="mt-2 flex items-center gap-2">
            {item.reason !== 'signedOut' && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  void handleSave();
                }}
                className="rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-60 px-3 py-1.5 font-bold text-[#FFFFFF] onboarding-white-text cursor-pointer"
              >
                {isSaving ? 'Saving...' : needsConfirmation ? 'Publish' : 'Try again'}
              </button>
            )}
            <button
              type="button"
              disabled={isSaving}
              onClick={() => dismissUnsavedProfile(item.profile.id)}
              className="rounded-lg px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              {needsConfirmation ? "Don't publish" : 'Hide'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
