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
  const { activeModal, setActiveModal, activeProfile, addCreation, addPost, setSelectedCreation } = useApp();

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

    const postText = description.trim()
      ? `${title.trim()} — ${description.trim()}`
      : `New ${category} showcase published: "${title.trim()}"`;
    addPost(
      postText,
      mediaUrl || undefined,
      newCreation.id,
      newCreation.circleId,
      newCreation.circleName,
      category,
      'creation'
    );

    setActiveModal(null);
    setSelectedCreation(newCreation);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/60 backdrop-blur-sm overflow-y-auto">
      <div className="ao-modal-card relative w-full max-w-lg text-slate-900 my-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="ao-card-ribbon" />
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between border-b border-stone-200/80 pb-4 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-0.5">
                Portfolio Entry
              </p>
              <h2
                className="fredericka-the-great-regular font-fredericka text-[#0B556A] text-xl sm:text-2xl leading-tight"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Add to Your Showcase
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Permanent portfolio piece for your public artist profile
              </p>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Creation Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Rukkamma / The Ghats In Rain"
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full rounded-xl border border-stone-300/90 bg-white px-3 py-2 text-xs text-slate-900 cursor-pointer focus:border-[#0B556A] focus:outline-none"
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
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Year
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                  className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900 font-mono tabular-nums focus:border-[#0B556A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Style / Sub-genre Tag
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="e.g. Kannada Folk / Disco, Monochrome 35mm"
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Description / Artistic Context <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Instruments, inspirations, medium used, or creative background story..."
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Media Image / Cover Art URL
              </label>
              <input
                type="text"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 font-mono focus:border-[#0B556A] focus:bg-white focus:outline-none"
              />
              <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1">
                {SAMPLE_MEDIA_OPTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMediaUrl(item.url)}
                    className="rounded-lg bg-[#FAF8F4] hover:bg-stone-100 border border-stone-200/90 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-[#0B556A] whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Preset: {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                External Stream or Purchase Link (Optional)
              </label>
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://open.spotify.com/... or Behance / YouTube"
                className="w-full rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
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
                disabled={!title.trim()}
                className="ao-btn-navy onboarding-white-text px-6 py-2.5 text-xs disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Publish Creation</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
