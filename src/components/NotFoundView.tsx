import React from 'react';
import { Compass, Home, BookOpen, ShoppingBag, SearchX } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotFoundView: React.FC = () => {
  const { setCurrentView, openAOMartFromMainMenu } = useApp();
  const attemptedPath =
    typeof window !== 'undefined' ? window.location.pathname : '/unknown';

  return (
    <section
      aria-labelledby="ao-not-found-heading"
      className="mx-auto flex min-h-[68vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0B1E38]/15 bg-white text-[#0B1E38] shadow-xs">
        <SearchX className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0E7490]">
        404 · Page Not Found
      </p>

      <h1
        id="ao-not-found-heading"
        className="fredericka-the-great-regular mt-2 text-3xl sm:text-4xl text-[#0B1E38]"
      >
        We could not find that ArtistOcean page
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
        The address{' '}
        <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-800">
          {attemptedPath}
        </span>{' '}
        does not match an active ArtistOcean page or creator handle. Continue exploring verified artists, artworks, or Artopedia below.
      </p>

      <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setCurrentView('landing')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E38] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#132E52] transition-colors cursor-pointer"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('discover')}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-900 hover:border-slate-900 transition-colors cursor-pointer"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Explore Artists</span>
        </button>

        <button
          type="button"
          onClick={openAOMartFromMainMenu}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-900 hover:border-slate-900 transition-colors cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Browse AO Mart</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('art-encyclopedia')}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-900 hover:border-slate-900 transition-colors cursor-pointer"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Open Artopedia</span>
        </button>
      </div>
    </section>
  );
};
