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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="ao-modal-card relative w-full max-w-md text-center text-slate-900">
          <div className="ao-card-ribbon" />
          <div className="p-6 sm:p-7">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 rounded-xl p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B556A] mb-4">
              <Lock className="h-5 w-5" />
            </div>

            <h2
              className="fredericka-the-great-regular font-fredericka text-xl text-[#0B556A] mb-2"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Sign In or Sign Up to Post
            </h2>
            <p className="text-xs text-slate-600 max-w-sm mx-auto mb-6 leading-relaxed">
              Only registered artists and members can publish posts, share studio updates, and showcase artwork on the AO Wall.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => setActiveModal('login')}
                className="ao-btn-navy onboarding-white-text w-full py-2.5 text-xs cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-cyan-300" />
                <span>Log In to Your Account</span>
              </button>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="ao-btn-stone w-full py-2.5 text-xs cursor-pointer"
              >
                <UserPlus className="h-4 w-4 text-[#0B556A]" />
                <span>Sign Up / Create Artist Profile</span>
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-stone-200/80 text-left space-y-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                <span>Publish unlimited creative updates and works-in-progress</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                <span>Attach music, artwork, poetry, and film creations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                <span>Connect with independent artists and build your audience</span>
              </div>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="ao-modal-card relative w-full max-w-lg text-slate-900 my-6">
        <div className="ao-card-ribbon" />
        <div className="p-6 sm:p-7">
          <div className="flex items-center justify-between border-b border-stone-200/80 pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-0.5 rounded-xl bg-white border border-stone-200/90 shrink-0">
                <img
                  src={
                    activeProfile?.avatar ||
                    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                  }
                  alt="Avatar"
                  className="h-10 w-10 rounded-lg object-cover"
                />
              </div>
              <div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-[#0B556A] text-xl leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  Post an Update
                </h2>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-0.5">
                  <span>
                    Posting as <strong className="text-[#0B1E38]">{activeProfile?.artistName || 'Member'}</strong>
                  </span>
                  <span className="text-stone-300">·</span>
                  <span className="font-semibold text-[#A14B0C]">{persona.title}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700 transition-colors cursor-pointer"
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
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none transition-colors"
                required
              />
            </div>

            {/* Attach an existing creation from showcase */}
            {myCreations.length > 0 && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Feature a Creation from your Showcase (Optional)</span>
                </label>
                <select
                  value={selectedCreationId}
                  onChange={(e) => setSelectedCreationId(e.target.value)}
                  className="w-full py-2 pl-3 pr-8 text-xs rounded-xl border border-stone-300/90 bg-white text-slate-800 focus:border-[#0B556A] focus:outline-none cursor-pointer"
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
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Image className="h-3.5 w-3.5 text-[#0B556A]" />
                <span>Image / Media URL Attachment (Optional)</span>
              </label>
              <input
                type="text"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none font-mono transition-colors"
              />
            </div>

            <div className="pt-3 border-t border-stone-200/80 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="ao-btn-stone px-4 py-2 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!text.trim()}
                className="ao-btn-navy onboarding-white-text px-5 py-2 text-xs disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5 text-cyan-300" />
                <span>Publish Post</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
