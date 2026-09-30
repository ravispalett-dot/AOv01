import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Image, Music, Link2 } from 'lucide-react';

export const PostComposerModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, addPost, creations } = useApp();

  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedCreationId, setSelectedCreationId] = useState('');

  if (activeModal !== 'create-post') return null;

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
