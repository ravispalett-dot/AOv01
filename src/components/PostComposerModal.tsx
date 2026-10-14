import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Image, Music, Lock, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';
import { getUserPersona } from '../utils/userPersona';

export const PostComposerModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, currentUser, addPost, creations } = useApp();

  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedCreationId, setSelectedCreationId] = useState('');

  const persona = getUserPersona(activeProfile?.userType || (currentUser ? 'Art Explorer' : null));

  if (activeModal !== 'create-post') return null;

  // If user is not logged in, prompt to Log In or Sign Up
  if (!currentUser || !activeProfile) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-center text-slate-900">
          <button
            onClick={() => setActiveModal(null)}
            className="absolute top-4 right-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 mb-4 shadow-xs">
            <Lock className="h-6 w-6" />
          </div>

          <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
            Sign In or Sign Up to Post
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
            Only registered artists and members can publish posts, share studio updates, and showcase artwork on the AO Wall.
          </p>

          <div className="space-y-2.5">
            <button
              onClick={() => setActiveModal('login')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>Log In to Your Account</span>
            </button>

            <button
              onClick={() => setActiveModal('onboarding')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-all active:scale-[0.98] cursor-pointer"
            >
              <UserPlus className="h-4 w-4 text-slate-600" />
              <span>Sign Up / Create Artist Profile</span>
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-left space-y-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Publish unlimited creative updates and works-in-progress</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Attach music, artwork, poetry, and film creations</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Connect with independent artists and build your audience</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const myCreations = creations.filter((c) => c.creatorId === activeProfile?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeProfile) return;

    addPost(text, mediaUrl || undefined, selectedCreationId || undefined);
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <img
              src={
                activeProfile?.avatar ||
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
              }
              alt="Avatar"
              className="h-9 w-9 rounded-xl object-cover border-2 shadow-2xs"
              style={{ borderColor: persona.mainColor }}
            />
            <div>
              <h2 className="font-display font-bold text-slate-900 text-base">
                Post an Update
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>Posting as <strong>{activeProfile?.artistName || 'Member'}</strong></span>
                <span
                  className="px-1.5 py-0.2 rounded font-bold text-[9px] border"
                  style={{
                    backgroundColor: persona.badgeBg,
                    color: persona.badgeText,
                    borderColor: persona.badgeBorder,
                  }}
                >
                  {persona.title}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="What are you composing, writing, sketching, or rehearsing today?"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none transition-colors shadow-2xs"
              required
            />
          </div>

          {/* Attach an existing creation from showcase */}
          {myCreations.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Music className="h-3.5 w-3.5 text-slate-500" />
                <span>Feature a Creation from your Showcase (Optional)</span>
              </label>
              <select
                value={selectedCreationId}
                onChange={(e) => setSelectedCreationId(e.target.value)}
                className="w-full py-2 pl-3 pr-8 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs focus:outline-none cursor-pointer"
              >
                <option value="">None (Plain text post)</option>
                {myCreations.map((cr) => (
                  <option key={cr.id} value={cr.id}>
                    {cr.title} ({cr.style}, {cr.year})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Image className="h-3.5 w-3.5 text-slate-500" />
              <span>Image / Media URL Attachment (Optional)</span>
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none font-mono transition-colors shadow-2xs"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white transition-all shadow-xs hover:opacity-95 active:scale-95 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: persona.mainColor,
                boxShadow: `0 2px 8px ${persona.glow}`,
              }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Publish Post</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
