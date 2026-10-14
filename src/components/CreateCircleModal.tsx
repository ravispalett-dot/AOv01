import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { X, Users, Sparkles } from 'lucide-react';
import { getUserPersona } from '../utils/userPersona';

export const CreateCircleModal: React.FC = () => {
  const { activeModal, setActiveModal, createCircle, navigateToCircle, activeProfile } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CreativeCategory>('Music');
  const [coverImage, setCoverImage] = useState(DISCIPLINE_COVERS['Music']);

  const persona = getUserPersona(activeProfile?.userType);

  if (activeModal !== 'create-circle') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    const newCircle = createCircle({
      name,
      description,
      category,
      coverImage,
    });

    setActiveModal(null);
    navigateToCircle(newCircle.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200/60">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-slate-900 text-lg">
                Create a New Circle
              </h2>
              <p className="text-xs text-slate-500">
                Prime Exclusive Feature · Launch a genre guild or local collective
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Circle Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kannada Independent Composers"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:bg-white focus:outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Discipline
            </label>
            <select
              value={category}
              onChange={(e) => {
                const newCat = e.target.value as CreativeCategory;
                setCategory(newCat);
                if (DISCIPLINE_COVERS[newCat]) {
                  setCoverImage(DISCIPLINE_COVERS[newCat]);
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 focus:border-cyan-500 focus:bg-white focus:outline-none transition-colors"
            >
              <option value="Music">Music</option>
              <option value="Visual Art">Visual Art</option>
              <option value="Photography">Photography</option>
              <option value="Writing">Writing</option>
              <option value="Film">Film</option>
              <option value="Dance">Dance</option>
              <option value="Theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Circle Purpose & Culture
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe what kind of creators this circle is for and what activities will take place..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-cyan-500 focus:bg-white focus:outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cover Image URL
            </label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-900 font-mono focus:border-cyan-500 focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 transition-colors disabled:opacity-50 shadow-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>Launch Circle</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
