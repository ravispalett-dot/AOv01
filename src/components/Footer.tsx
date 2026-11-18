import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, RefreshCw, Trash2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const { currentView, setCurrentView, setIsAdmin, resetToDefaults, deleteAllUserData, isArtExplorer, currentUser, showToast } = useApp();
  const isLightMode = !currentUser || isArtExplorer || currentView === 'landing' || currentView === 'profile' || currentView === 'discover' || currentView === 'circles' || currentView === 'circle-detail' || currentView === 'academia';

  return (
    <footer
      className={`border-t py-12 text-xs transition-colors duration-300 ${
        isLightMode
          ? 'border-slate-200 bg-white text-slate-500'
          : 'border-neutral-850 text-neutral-400'
      }`}
      style={{ backgroundColor: isLightMode ? '#ffffff' : 'var(--canvas-bg, #0b0c0e)' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <span className={`font-display font-bold text-base ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
              Artistocean
            </span>
            <span className={`hidden sm:inline ${isLightMode ? 'text-slate-300' : 'text-neutral-700'}`}>|</span>
            <span className={isLightMode ? 'text-slate-500' : 'text-neutral-500'}>
              Your Creative Identity. All in one ocean.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              onClick={() => setCurrentView('landing')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors' : 'hover:text-white transition-colors'}
            >
              About Platform
            </button>
            <button
              onClick={() => setCurrentView('academia')}
              className={isLightMode ? 'hover:text-slate-900 text-teal-600 font-medium transition-colors' : 'text-teal-400 hover:text-white transition-colors'}
            >
              Art Schools
            </button>
            <button
              onClick={() => setCurrentView('discover')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors' : 'hover:text-white transition-colors'}
            >
              Explore Artists
            </button>
            <button
              onClick={() => setCurrentView('circles')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors' : 'hover:text-white transition-colors'}
            >
              My Circles
            </button>
            <button
              onClick={() => {
                setIsAdmin(true);
                setCurrentView('admin');
              }}
              className="text-amber-500 hover:text-amber-600 transition-colors flex items-center gap-1"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Admin Console</span>
            </button>
            <button
              onClick={() => {
                deleteAllUserData();
                showToast('All user data deleted. Clean baseline ready.');
              }}
              className={`${isLightMode ? 'text-rose-500 hover:text-rose-700' : 'text-rose-400 hover:text-rose-300'} transition-colors flex items-center gap-1 cursor-pointer`}
              title="Delete all user data and clear all client storage"
            >
              <Trash2 className="h-3 w-3" />
              <span>Delete All User Data</span>
            </button>
            <button
              onClick={resetToDefaults}
              className={`${isLightMode ? 'text-slate-400 hover:text-slate-600' : 'text-neutral-500 hover:text-neutral-300'} transition-colors flex items-center gap-1 cursor-pointer`}
              title="Reset state to initial sample data"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>

        <div className={`mt-8 pt-6 border-t text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-2 ${
          isLightMode ? 'border-slate-100 text-slate-400' : 'border-neutral-900 text-neutral-600'
        }`}>
          <p>© 2026 Artistocean. Dedicated to independent creators across every discipline.</p>
          <p>Minimum Lovable Product (MLP) Architecture</p>
        </div>
      </div>
    </footer>
  );
};
