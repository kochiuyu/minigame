import React, { useState } from 'react';
import {
  FlaskConical,
  Users,
  SlidersHorizontal,
  LayoutGrid,
  LogOut,
  X,
  ChevronDown,
  UserCircle2,
  ArrowUpRight
} from 'lucide-react';
import { AuthSession, GameConfig } from '../types';
import { getCurriculumNumber } from '../data/curriculumOrder';

interface HeaderProps {
  authSession: AuthSession | null;
  onSignOut: () => void;
  onOpenSignIn?: () => void;
  completedRoundsCount: number;
  totalRounds?: number;
  currentWeek?: GameConfig;
  allWeeks?: GameConfig[];
  onSelectWeek?: (gameId: number) => void;
  currentMode: 'solo' | 'live' | 'sandbox';
  onSelectMode: (mode: 'solo' | 'live' | 'sandbox') => void;
  soloModuleId?: number;
  soloNodeLabel?: string;
  soloGameIndex?: number;
  totalSoloGames?: number;
  completedSoloGamesCount?: number;
  sandboxGameId?: number;
}

export const Header: React.FC<HeaderProps> = ({
  authSession,
  onSignOut,
  onOpenSignIn,
  currentWeek,
  allWeeks = [],
  onSelectWeek,
  currentMode,
  onSelectMode
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);

  const isStudent = authSession?.role === 'student';
  const isAuthenticated = Boolean(authSession && authSession.role !== 'guest');

  // Group games by category for the Live Class quick catalog
  const categories = Array.from(new Set(allWeeks.map(g => g.category || 'Other Classroom Games')));

  const navItems: Array<{
    id: 'solo' | 'sandbox' | 'live';
    label: string;
    mobileLabel: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'solo', label: 'Solo Lab', mobileLabel: 'Solo', Icon: FlaskConical },
    { id: 'sandbox', label: 'What-If Lab', mobileLabel: 'What-If', Icon: SlidersHorizontal },
    { id: 'live', label: 'Live Class', mobileLabel: 'Live Class', Icon: Users }
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-[#090d16]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 min-h-14 flex items-center justify-between gap-1 sm:gap-4">
        {/* Zone 1: Clean Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectMode('solo')}
          aria-label="Game Theory Lab home"
          className="flex items-center min-h-10 gap-2.5 shrink-0 cursor-pointer group text-left rounded-lg py-1"
        >
          <span className="h-7 w-7 rounded-lg bg-blue-600/15 border border-blue-400/30 flex items-center justify-center font-mono font-bold text-sky-400 text-sm shrink-0 group-hover:border-sky-400/50 transition-colors">
            Γ
          </span>
          <span className="hidden min-[510px]:inline text-sm sm:text-[15px] font-bold tracking-tight text-slate-50 whitespace-nowrap">
            Game Theory <span className="text-slate-400 font-medium ">Lab</span>
          </span>
        </button>

        {/* Zone 2: Single-Line Platform Navigation */}
        <nav
          aria-label="Workspace modes"
          className="flex items-center gap-0.5 sm:gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.08] min-w-0 max-sm:flex-1"
        >
          {navItems.map(({ id, label, mobileLabel, Icon }) => {
            const active = currentMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMode(id)}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`min-h-10 px-1 sm:px-2 lg:px-3.5 max-sm:flex-1 py-1 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="hidden min-[390px]:inline w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{mobileLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Clean Contextual Action / Account Control */}
        <div className={`items-center gap-2 shrink-0 relative ${!isAuthenticated || currentMode === 'live' ? 'hidden md:flex' : 'flex'}`}>
          {currentMode === 'live' && onSelectWeek && allWeeks.length > 0 && (
            <button
              type="button"
              onClick={() => setIsGameMenuOpen(prev => !prev)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer hidden md:flex items-center gap-1.5 border ${
                isGameMenuOpen
                  ? 'bg-white/[0.08] text-sky-300 border-sky-400/40'
                  : 'bg-white/[0.03] text-slate-300 hover:text-white hover:bg-white/[0.07] border-white/[0.08]'
              }`}
              title="Browse classroom games catalog"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Games ({allWeeks.length})</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isGameMenuOpen ? 'rotate-180' : ''}`} />
            </button>
          )}

          {currentMode !== 'live' && (
            !isAuthenticated ? (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="min-h-10 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 border border-white/[0.12] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Join Live Class</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
              </button>
            ) : (
              <div className="flex items-center gap-0.5 sm:gap-2">
                {isStudent ? (
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(prev => !prev)}
                    aria-expanded={isProfileOpen}
                    className="min-h-10 px-2 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer flex items-center gap-1.5"
                    title="View student profile"
                  >
                    <UserCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="hidden md:inline max-w-[140px] truncate">{authSession?.alias || authSession?.name}</span>
                    <span className="sr-only md:hidden">My profile</span>
                  </button>
                ) : (
                  <span className="hidden md:inline text-xs font-medium text-slate-300 px-1.5">
                    {authSession?.name}
                  </span>
                )}

                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-10 px-2 py-1 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] border border-white/[0.08] transition-colors cursor-pointer flex items-center gap-1.5"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            )
          )}

          {/* Full Games Dropdown Menu (Live mode) */}
          {isGameMenuOpen && onSelectWeek && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[#111827] border border-white/[0.12] rounded-2xl shadow-2xl p-3 z-50 text-left max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08] px-1">
                <span className="text-xs font-semibold text-slate-100">
                  Classroom Experiments Suite
                </span>
                <button
                  type="button"
                  onClick={() => setIsGameMenuOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/[0.06] cursor-pointer"
                  aria-label="Close games menu"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-4 pt-3">
                {categories.map(cat => {
                  const catGames = allWeeks.filter(g => (g.category || 'Other Classroom Games') === cat);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider px-2">
                        {cat}
                      </div>
                      <div className="space-y-0.5">
                        {catGames.map(game => {
                          const isCurrent = currentWeek?.id === game.id;
                          return (
                            <button
                              key={game.id}
                              type="button"
                              onClick={() => {
                                onSelectWeek(game.id);
                                setIsGameMenuOpen(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors cursor-pointer flex items-start gap-2.5 ${
                                isCurrent
                                  ? 'bg-blue-600/20 text-white border border-blue-500/30'
                                  : 'text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent'
                              }`}
                            >
                              <span className="text-sm shrink-0 mt-0.5 opacity-90">{game.icon}</span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold leading-tight flex items-center justify-between gap-2">
                                  <span className="truncate">
                                    Game {getCurriculumNumber(game.id)}: {game.shortTitle || game.title}
                                  </span>
                                  {isCurrent && (
                                    <span className="text-[10px] font-mono text-sky-300 shrink-0">
                                      Active
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] line-clamp-1 mt-0.5 text-slate-400">
                                  {game.keyTakeaway || game.purpose}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Slide-Down Student Profile Bar when toggled */}
      {isProfileOpen && isStudent && authSession && (
        <div className="bg-[#111827] border-t border-white/[0.08] px-4 sm:px-6 py-2.5 text-xs text-slate-300">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px]">
              <span><span className="text-slate-500">Name:</span> <span className="text-slate-100">{authSession.name}</span></span>
              <span><span className="text-slate-500">ID:</span> <span className="text-slate-100">{authSession.id}</span></span>
              {authSession.alias && (
                <span><span className="text-slate-500">Alias:</span> <span className="text-sky-300">{authSession.alias}</span></span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsProfileOpen(false)}
              className="text-slate-400 hover:text-white font-medium text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
