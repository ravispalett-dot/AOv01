import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentView, setIsAdmin, resetToDefaults, currentUser } = useApp();
  const isGuest = !currentUser;

  return (
    <footer
      className={`border-t py-12 text-neutral-400 text-xs transition-colors duration-500 ${
        isGuest
          ? 'border-[#15233c] bg-[#050a14]/60 backdrop-blur-sm'
          : 'border-neutral-850 bg-black/40 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <span className="font-display font-bold text-white text-base">
              Artistocean
            </span>
            <span className="hidden sm:inline text-neutral-700">|</span>
            <span className="text-neutral-500">
              Your Creative Identity. All in one ocean.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              onClick={() => setCurrentView('landing')}
              className="hover:text-white transition-colors"
            >
              About Platform
            </button>
            <button
              onClick={() => setCurrentView('discover')}
              className="hover:text-white transition-colors"
            >
              Directory
            </button>
            <button
              onClick={() => setCurrentView('circles')}
              className="hover:text-white transition-colors"
            >
              Circles
            </button>
            <button
              onClick={() => {
                setIsAdmin(true);
                setCurrentView('admin');
              }}
              className="text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Admin Console</span>
            </button>
            <button
              onClick={resetToDefaults}
              className="text-neutral-500 hover:text-neutral-300 transition-colors flex items-center gap-1"
              title="Reset state to initial sample data"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-900 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between text-neutral-600 gap-2">
          <p>© 2026 Artistocean. Dedicated to independent creators across every discipline.</p>
          <p>Minimum Lovable Product (MLP) Architecture</p>
        </div>
      </div>
    </footer>
  );
};
