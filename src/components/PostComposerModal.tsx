import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Image, Music, Link2, Lock, LogIn, UserPlus, Sparkles, CheckCircle2 } from 'lucide-react';

export const PostComposerModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, currentUser, addPost, creations } = useApp();

  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedCreationId, setSelectedCreationId] = useState('');

  if (activeModal !== 'create-post') return null;

  // If user is not logged in, prompt to Log In or Sign Up
  if (!currentUser || !activeProfile) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
        <div className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-7 shadow-2xl text-center">
          <button
            onClick={() => setActiveModal(null)}
            className="absolute top-4 right-4 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-4 shadow-lg shadow-cyan-950/40">
            <Lock className="h-7 w-7" />
          </div>

          <h2 className="font-display text-xl font-bold text-white mb-2">
            Sign In or Sign Up to Post
          </h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto mb-6 leading-relaxed">
            Only registered artists and members can publish posts, share studio updates, and showcase artwork on the AO Wall.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => setActiveModal('login')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 active:scale-[0.98]"
            >
              <LogIn className="h-4 w-4" />
              <span>Log In to Your Account</span>
            </button>

            <button
              onClick={() => setActiveModal('onboarding')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800/80 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 hover:border-neutral-600 transition-all active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4 text-cyan-400" />
              <span>Sign Up / Create Artist Profile</span>
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-neutral-800/80 text-left space-y-2 text-[11px] text-neutral-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span>Publish unlimited creative updates and works-in-progress</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span>Attach music, artwork, poetry, and film creations</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <img
              src={
                activeProfile?.avatar ||
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
              }
              alt="Avatar"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <div>
              <h2 className="font-display font-bold text-white text-base">
                Post an Update
              </h2>
              <p className="text-[11px] text-neutral-400">
                Sharing as {activeProfile?.artistName || 'Artistocean Member'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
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
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          {/* Attach an existing creation from showcase */}
          {myCreations.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <Music className="h-3.5 w-3.5 text-cyan-400" />
                <span>Feature a Creation from your Showcase (Optional)</span>
              </label>
              <select
                value={selectedCreationId}
                onChange={(e) => setSelectedCreationId(e.target.value)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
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
            <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
              <Image className="h-3.5 w-3.5 text-neutral-400" />
              <span>Image / Media URL Attachment (Optional)</span>
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none font-mono"
            />
          </div>

          <div className="pt-3 border-t border-neutral-800 flex justify-end">
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors disabled:opacity-50"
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
