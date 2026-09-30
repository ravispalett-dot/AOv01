import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import { X, Sparkles, Upload, Music, Palette, Camera } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div>
            <h2 className="font-display font-bold text-white text-lg sm:text-xl">
              Add to Your Showcase
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Permanent portfolio piece for your public artist profile
            </p>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Creation Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rukkamma / The Ghats In Rain"
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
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
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Year
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Style / Sub-genre Tag
            </label>
            <input
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="e.g. Kannada Folk / Disco, Monochrome 35mm"
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Description / Artistic Context
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Instruments, inspirations, medium used, or creative background story..."
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Media Image / Cover Art URL
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white font-mono focus:border-cyan-500 focus:outline-none"
            />
            <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1">
              {SAMPLE_MEDIA_OPTIONS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMediaUrl(item.url)}
                  className="rounded-lg bg-neutral-950 border border-neutral-850 px-2 py-1 text-[10px] text-neutral-400 hover:text-white hover:border-neutral-700 whitespace-nowrap"
                >
                  Preset: {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              External Stream or Purchase Link (Optional)
            </label>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://open.spotify.com/... or Behance / YouTube"
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-neutral-800 flex justify-end">
            <button
              type="submit"
              disabled={!title.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors disabled:opacity-50"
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
