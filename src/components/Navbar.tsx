import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  Users,
  Home,
  User,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  PlusCircle,
  CheckCircle2,
  LogOut,
  UserCheck,
  MessageCircle,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    activeProfile,
    currentUser,
    switchUserPersona,
    isAdmin,
    setIsAdmin,
    setActiveModal,
    navigateToProfile,
    openChatWithAdmin,
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const isGuest = !currentUser;

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-500 ${
        isGuest
          ? 'border-[#15233c] bg-[#071120]/90'
          : 'border-neutral-800 bg-[#0a0b0d]/90'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView('landing')}
            className="group flex items-center gap-2 text-left focus:outline-none"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-cyan-400">
              Artistocean
            </span>
          </button>
        </div>

        {/* Zone 2: Clean text navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <button
            onClick={() => setCurrentView('home')}
            className={`transition-colors flex items-center gap-1.5 ${
              currentView === 'home' ? 'text-cyan-400 font-semibold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Home className="h-4 w-4" />
            Feed
          </button>

          <button
            onClick={() => setCurrentView('discover')}
            className={`transition-colors flex items-center gap-1.5 ${
              currentView === 'discover' ? 'text-cyan-400 font-semibold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4" />
            Discover
          </button>

          <button
            onClick={() => setCurrentView('circles')}
            className={`transition-colors flex items-center gap-1.5 ${
              currentView === 'circles' || currentView === 'circle-detail'
                ? 'text-cyan-400 font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            Circles
          </button>

          {activeProfile && (
            <button
              onClick={() => navigateToProfile(activeProfile.id)}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'profile' && !isAdmin
                  ? 'text-cyan-400 font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <User className="h-4 w-4" />
              My Profile
            </button>
          )}

          <button
            onClick={() => openChatWithAdmin()}
            className="transition-colors flex items-center gap-1.5 text-neutral-400 hover:text-cyan-300"
          >
            <MessageCircle className="h-4 w-4" />
            Chat
          </button>

          <button
            onClick={() => {
              setIsAdmin(true);
              setCurrentView('admin');
            }}
            className={`transition-colors flex items-center gap-1.5 ${
              currentView === 'admin' ? 'text-amber-400 font-semibold' : 'text-neutral-400 hover:text-amber-300'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            Admin Panel
          </button>
        </nav>

        {/* Zone 3: Actions & User Persona Switcher */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => openChatWithAdmin()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/90 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
            title="Chat with Admin or followed artists"
          >
            <MessageCircle className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Messages</span>
          </button>

          {currentUser ? (
            <>
              <button
                onClick={() => setActiveModal('create-post')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800"
              >
                <PlusCircle className="h-3.5 w-3.5 text-cyan-400" />
                Post
              </button>

              <button
                onClick={() => setActiveModal('prime')}
                className={`hidden lg:inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeProfile?.tier === 'prime'
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-sm hover:brightness-105'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {activeProfile?.tier === 'prime' ? 'Prime Active' : 'Get Prime'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setActiveModal('onboarding')}
              className="inline-flex items-center rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-cyan-400"
            >
              Create Your Profile
            </button>
          )}

          {/* Persona / Account Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
              className={`flex items-center gap-2 rounded-lg border p-1.5 pr-2.5 text-xs font-medium transition-colors ${
                isGuest
                  ? 'border-cyan-500/30 bg-cyan-950/30 text-cyan-200 hover:border-cyan-500/60'
                  : 'border-neutral-800 bg-neutral-900/80 text-neutral-200 hover:border-neutral-700 hover:bg-neutral-850'
              }`}
              title="Switch viewing persona or role"
            >
              {activeProfile ? (
                <img
                  src={activeProfile.avatar}
                  alt={activeProfile.name}
                  className="h-6 w-6 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-900/40 text-cyan-400">
                  <User className="h-3.5 w-3.5" />
                </div>
              )}
              <span className="max-w-[110px] truncate text-left">
                {isAdmin
                  ? 'Admin Mode'
                  : activeProfile
                  ? activeProfile.artistName
                  : 'Guest'}
              </span>
              <ChevronDown className="h-3 w-3 text-neutral-400" />
            </button>

            {isPersonaMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-64 rounded-xl border border-neutral-800 bg-neutral-900 p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150"
                onClick={() => setIsPersonaMenuOpen(false)}
              >
                <div className="px-2.5 py-2 border-b border-neutral-800">
                  <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Interactive Persona Switcher
                  </p>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    Experience Artistocean from any role
                  </p>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => switchUserPersona('ravi')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                  >
                    <div>
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        Ravispalette
                        <span className="text-[10px] text-cyan-400">● Default</span>
                      </div>
                      <div className="text-[11px] text-neutral-400">Music Composer · Bengaluru</div>
                    </div>
                    {activeProfile?.id === 'creator-ravi' && !isAdmin && (
                      <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveModal('onboarding')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                  >
                    <div>
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <PlusCircle className="h-3.5 w-3.5 text-emerald-400" />
                        Create New Artist Profile
                      </div>
                      <div className="text-[11px] text-neutral-400">Walk through the 5-min onboarding</div>
                    </div>
                  </button>

                  <button
                    onClick={() => switchUserPersona('admin')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                  >
                    <div>
                      <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                        Platform Admin
                      </div>
                      <div className="text-[11px] text-neutral-400">Verify artists, moderate, view stats</div>
                    </div>
                    {isAdmin && <CheckCircle2 className="h-4 w-4 text-amber-400" />}
                  </button>

                  <button
                    onClick={() => switchUserPersona('guest')}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-300 hover:bg-neutral-800 transition-colors text-left"
                  >
                    <div>
                      <div className="font-medium text-neutral-300 flex items-center gap-1.5">
                        <LogOut className="h-3.5 w-3.5 text-neutral-400" />
                        Browse as Logged-Out Guest
                      </div>
                      <div className="text-[11px] text-neutral-500">View public landing & profiles</div>
                    </div>
                    {!currentUser && <CheckCircle2 className="h-4 w-4 text-neutral-400" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav bar row */}
      <div
        className={`flex md:hidden border-t px-4 py-2 justify-around text-xs transition-colors duration-500 ${
          isGuest
            ? 'border-[#15233c] bg-[#071120] text-slate-400'
            : 'border-neutral-850 bg-[#0a0b0d] text-neutral-400'
        }`}
      >
        <button
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'home' ? 'text-cyan-400 font-medium' : 'text-neutral-400'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Feed</span>
        </button>

        <button
          onClick={() => setCurrentView('discover')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'discover' ? 'text-cyan-400 font-medium' : 'text-neutral-400'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>Discover</span>
        </button>

        <button
          onClick={() => setCurrentView('circles')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'circles' || currentView === 'circle-detail'
              ? 'text-cyan-400 font-medium'
              : 'text-neutral-400'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Circles</span>
        </button>

        <button
          onClick={() => openChatWithAdmin()}
          className="flex flex-col items-center gap-1 py-1 text-neutral-400 hover:text-cyan-400"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Chat</span>
        </button>

        {activeProfile ? (
          <button
            onClick={() => navigateToProfile(activeProfile.id)}
            className={`flex flex-col items-center gap-1 py-1 ${
              currentView === 'profile' ? 'text-cyan-400 font-medium' : 'text-neutral-400'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </button>
        ) : (
          <button
            onClick={() => setActiveModal('onboarding')}
            className="flex flex-col items-center gap-1 py-1 text-cyan-400 font-medium"
          >
            <UserCheck className="h-4 w-4" />
            <span>Join</span>
          </button>
        )}
      </div>
    </header>
  );
};
