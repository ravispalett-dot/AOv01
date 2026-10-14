import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import { X, Sparkles, Music } from 'lucide-react';
import { getUserPersona } from '../utils/userPersona';

const SAMPLE_MEDIA_OPTIONS = [
  { label: 'Studio Acoustics & Audio', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80' },
  { label: 'Fine Art & Painting', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80' },
  { label: 'Cinematography & Film', url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80' },
  { label: 'Monochrome Photography', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80' },
];

export const CreateCreationModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, addCreation, setSelectedCreation } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CreativeCategory>(activeProfile?.primaryCategory || 'Music');
  const [style, setStyle] = useState(activeProfile?.artStyle || 'Contemporary Fusion');
  const [year, setYear] = useState(2024);
  const [mediaUrl, setMediaUrl] = useState(SAMPLE_MEDIA_OPTIONS[0].url);
  const [externalUrl, setExternalUrl] = useState('');

  const persona = getUserPersona(activeProfile?.userType);

  if (activeModal !== 'create-creation') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !activeProfile) return;

    const newCreation = addCreation({
      creatorId: activeProfile.id,
      title,
      description,
      mediaUrl,
      mediaType: category === 'Music' ? 'audio' : 'image',
      category,
      style,
      year,
      externalUrl: externalUrl || undefined,
      featured: true,
    });

    setActiveModal(null);
    setSelectedCreation(newCreation);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div>
            <h2 className="font-display font-bold text-slate-900 text-lg sm:text-xl">
              Add to Your Showcase
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Permanent portfolio piece for your public artist profile
            </p>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Creation Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rukkamma / The Ghats In Rain"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:outline-none shadow-2xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-2xs cursor-pointer focus:outline-none"
              >
                <option value="Music">Music</option>
                <option value="Visual Art">Visual Art</option>
                <option value="Photography">Photography</option>
                <option value="Writing">Writing</option>
                <option value="Film">Film</option>
                <option value="Dance">Dance</option>
                <option value="Theatre">Theatre</option>
                <option value="Design">Design</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Year
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-500 focus:outline-none shadow-2xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Style / Sub-genre Tag
            </label>
            <input
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="e.g. Kannada Folk / Disco, Monochrome 35mm"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:outline-none shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Description / Artistic Context <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Instruments, inspirations, medium used, or creative background story..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:outline-none shadow-2xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Media Image / Cover Art URL
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 font-mono focus:border-slate-500 focus:outline-none shadow-2xs"
            />
            <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1">
              {SAMPLE_MEDIA_OPTIONS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMediaUrl(item.url)}
                  className="rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 px-2 py-1 text-[10px] text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer transition-colors"
                >
                  Preset: {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              External Stream or Purchase Link (Optional)
            </label>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://open.spotify.com/... or Behance / YouTube"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:outline-none shadow-2xs"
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
              disabled={!title.trim()}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold text-white transition-all shadow-xs hover:opacity-95 active:scale-95 disabled:opacity-50 cursor-pointer"
              style={{
                backgroundColor: persona.mainColor,
                boxShadow: `0 2px 8px ${persona.glow}`,
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>Publish Creation</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
