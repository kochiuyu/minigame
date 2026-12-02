import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SignInPortal } from './components/SignInPortal';
import { FirebaseLiveClass } from './components/FirebaseLiveClass';
import { StudentMobileView } from './components/StudentMobileView';
import { InstructorDashboard } from './components/InstructorDashboard';
import { SoloLabView } from './components/SoloLabView';
import { WhatIfSandbox } from './components/WhatIfSandbox';
import { WEEKS } from './data/weeks';
import { CURRICULUM_TIERS } from './data/curriculumOrder';
import { StudentInfo, RoundsState, ReflectionsState, RoundData, AuthSession } from './types';
import { safeStorage } from './utils/safeStorage';

export default function App() {
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [platformMode, setPlatformMode] = useState<'solo' | 'live' | 'sandbox'>(() =>
    new URLSearchParams(window.location.search).get('join') === 'live' ? 'live' : 'solo'
  );
  const [sandboxGameId, setSandboxGameId] = useState<number>(7);
  const [studentInfo, setStudentInfo] = useState<StudentInfo>({ name: '', id: '', alias: '' });
  const [activeWeekId, setActiveWeekId] = useState<number>(7);
  const [activeRoundNum, setActiveRoundNum] = useState<number>(1);
  const [totalRounds, setTotalRounds] = useState<number>(6);
  const [roundsData, setRoundsData] = useState<RoundsState>({});
  const [reflections, setReflections] = useState<ReflectionsState>({});
  const [copyStatus, setCopyStatus] = useState<string>('');
  const [soloModuleId, setSoloModuleId] = useState<number>(1);
  const [soloNodeLabel, setSoloNodeLabel] = useState<string>('Game 1 of 13');
  const [soloGameIndex, setSoloGameIndex] = useState<number>(1);
  const [totalSoloGames, setTotalSoloGames] = useState<number>(13);
  const [completedSoloGamesCount, setCompletedSoloGamesCount] = useState<number>(0);
  const [isLiveSignInOpen, setIsLiveSignInOpen] = useState<boolean>(false);

  // Load data from safeStorage on mount
  useEffect(() => {
    try {
      const savedAuth = safeStorage.getItem('gameTheoryAuthSession');
      const savedInfo = safeStorage.getItem('gameTheoryStudentInfo');
      const savedRounds = safeStorage.getItem('gameTheoryRounds');
      const savedReflections = safeStorage.getItem('gameTheoryReflections');
      const savedWeek = safeStorage.getItem('gameTheoryActiveWeek');
      const savedRound = safeStorage.getItem('gameTheoryActiveRound');
      const savedTotalRounds = safeStorage.getItem('gameTheoryTotalRounds');
      const savedPlatformMode = safeStorage.getItem('gameTheoryPlatformMode');
      const savedSandboxGame = safeStorage.getItem('gameTheorySandboxGame');

      if (savedAuth) setAuthSession(JSON.parse(savedAuth));
      if (savedInfo) setStudentInfo(JSON.parse(savedInfo));
      if (savedRounds) setRoundsData(JSON.parse(savedRounds));
      if (savedReflections) setReflections(JSON.parse(savedReflections));
      if (savedWeek) setActiveWeekId(parseInt(savedWeek, 10));
      else setActiveWeekId(7); // Default to Auction Game as requested
      if (savedRound) setActiveRoundNum(parseInt(savedRound, 10));
      if (savedTotalRounds) setTotalRounds(parseInt(savedTotalRounds, 10));
      if (new URLSearchParams(window.location.search).get('join') !== 'live' &&
        (savedPlatformMode === 'solo' || savedPlatformMode === 'live' || savedPlatformMode === 'sandbox')) {
        setPlatformMode(savedPlatformMode);
      }
      if (savedSandboxGame) setSandboxGameId(parseInt(savedSandboxGame, 10));
    } catch {
      // Graceful fallback without console error
    }
  }, []);

  // Save data to safeStorage on change
  useEffect(() => {
    try {
      if (authSession) {
        safeStorage.setItem('gameTheoryAuthSession', JSON.stringify(authSession));
      } else {
        safeStorage.removeItem('gameTheoryAuthSession');
      }
      safeStorage.setItem('gameTheoryStudentInfo', JSON.stringify(studentInfo));
      safeStorage.setItem('gameTheoryRounds', JSON.stringify(roundsData));
      safeStorage.setItem('gameTheoryReflections', JSON.stringify(reflections));
      safeStorage.setItem('gameTheoryActiveWeek', String(activeWeekId));
      safeStorage.setItem('gameTheoryActiveRound', String(activeRoundNum));
      safeStorage.setItem('gameTheoryTotalRounds', String(totalRounds));
      safeStorage.setItem('gameTheoryPlatformMode', platformMode);
      safeStorage.setItem('gameTheorySandboxGame', String(sandboxGameId));
    } catch {
      // Graceful fallback
    }
  }, [authSession, studentInfo, roundsData, reflections, activeWeekId, activeRoundNum, totalRounds, platformMode, sandboxGameId]);

  const handleSignIn = (session: AuthSession) => {
    setAuthSession(session);
    if (session.role === 'student') {
      const isNewStudent = !studentInfo.id || studentInfo.id !== session.id;
      setStudentInfo({
        name: session.name,
        id: session.id || '',
        alias: session.alias || ''
      });
      if (isNewStudent) {
        // Provide a clean fresh trial for the new student
        setRoundsData(prev => {
          const updated = { ...prev };
          delete updated[activeWeekId];
          return updated;
        });
        setActiveRoundNum(1);
      } else {
        // Resume student at first incomplete round
        const currentRounds = roundsData[activeWeekId] || {};
        const firstIncomplete = Array.from({ length: totalRounds }, (_, i) => i + 1).find(
          r => !currentRounds[r]?.isStep2Locked
        ) || 1;
        setActiveRoundNum(firstIncomplete);
      }
    }
  };

  const handleSignOut = () => {
    setAuthSession(null);
    setPlatformMode('solo');
  };

  const handleFillFreshTrial = (newRounds: { [roundNum: number]: RoundData }) => {
    setRoundsData(prev => {
      const updated = {
        ...prev,
        [activeWeekId]: newRounds
      };
      try {
        safeStorage.setItem('gameTheoryRounds', JSON.stringify(updated));
      } catch {
        // Safe fallback
      }
      return updated;
    });
    setActiveRoundNum(totalRounds + 1); // Open full summary
  };

  const handleResetTrial = () => {
    setRoundsData(prev => {
      const updated = { ...prev };
      delete updated[activeWeekId];
      try {
        safeStorage.setItem('gameTheoryRounds', JSON.stringify(updated));
      } catch {
        // Safe fallback
      }
      return updated;
    });
    setActiveRoundNum(1);
  };

  const handleFieldChange = (roundNum: number, fieldId: string, value: string) => {
    setRoundsData(prev => {
      const weekData = prev[activeWeekId] || {};
      const roundData = weekData[roundNum] || {};
      return {
        ...prev,
        [activeWeekId]: {
          ...weekData,
          [roundNum]: {
            ...roundData,
            [fieldId]: value
          }
        }
      };
    });
  };

  const handleLockStep1 = (roundNum: number) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setRoundsData(prev => {
      const weekData = prev[activeWeekId] || {};
      const roundData = weekData[roundNum] || {};
      return {
        ...prev,
        [activeWeekId]: {
          ...weekData,
          [roundNum]: {
            ...roundData,
            isStep1Locked: true,
            step1Time: timeStr
          }
        }
      };
    });
  };

  const handleLockStep2 = (roundNum: number) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setRoundsData(prev => {
      const weekData = prev[activeWeekId] || {};
      const roundData = weekData[roundNum] || {};
      return {
        ...prev,
        [activeWeekId]: {
          ...weekData,
          [roundNum]: {
            ...roundData,
            isStep2Locked: true,
            step2Time: timeStr
          }
        }
      };
    });
  };

  const handleReflectionChange = (text: string) => {
    setReflections(prev => ({ ...prev, [activeWeekId]: text }));
  };

  const currentWeek = WEEKS.find(w => w.id === activeWeekId) || WEEKS[0];
  const currentWeekRounds = roundsData[activeWeekId] || {};
  const completedRoundsCount = Object.values(currentWeekRounds).filter(r => r.isStep2Locked).length;

  const generateSubmissionText = () => {
    const wData = roundsData[activeWeekId] || {};
    const refText = reflections[activeWeekId] || "No reflection provided.";

    let totalScore = 0;
    let completedCount = 0;

    for (let r = 1; r <= totalRounds; r++) {
      const rData = wData[r];
      if (rData && rData.isStep2Locked) {
        completedCount++;
        const calculated = currentWeek.calculate(rData);
        if (calculated && calculated["Your Score"]) {
          const match = String(calculated["Your Score"]).match(/(\d+)/);
          if (match) totalScore += parseInt(match[1], 10);
        }
      }
    }

    let text = `Game Theory Lab Submission\n`;
    text += `Student: ${studentInfo.name || authSession?.name || "Unknown"} (${studentInfo.id || authSession?.id || "No ID"})\n`;
    text += `Alias: ${studentInfo.alias || authSession?.alias || "None"}\n`;
    text += `Game: ${currentWeek.title}\n`;
    text += `Total Score: ${totalScore} points across ${completedCount} of ${totalRounds} rounds\n\n`;
    text += `--- ROUND DATA ---\n`;

    for (let r = 1; r <= totalRounds; r++) {
      const rData: RoundData = wData[r] || {};
      if (!rData.isStep1Locked && !rData.isStep2Locked) continue;

      text += `Round ${r}${rData.isStep2Locked ? ' [COMPLETED]' : ' [INCOMPLETE]'}:\n`;
      if (rData.step1Time) text += `  [Locked at ${rData.step1Time}]\n`;
      if (rData.step2Time && rData.step2Time !== rData.step1Time) text += `  [Resolved at ${rData.step2Time}]\n`;

      const numPartners = currentWeek.partners || 1;
      for (let p = 1; p <= numPartners; p++) {
        const alias = rData[`partnerAlias${p}`];
        if (alias) text += `  Opponent/Group Member: ${alias}\n`;
      }

      currentWeek.fields.forEach(field => {
        text += `  ${field.label}: ${rData[field.id] !== undefined && rData[field.id] !== '' ? rData[field.id] : "-"}\n`;
      });

      if (rData.isStep2Locked) {
        const calculated = currentWeek.calculate(rData);
        if (calculated) {
          text += `  > Results:\n`;
          Object.entries(calculated).forEach(([key, val]) => {
            text += `    ${key}: ${val}\n`;
          });
        }
      }
    }

    text += `\n--- REFLECTION ---\n${refText}\n`;
    return text;
  };

  const handleCopySubmission = async () => {
    const text = generateSubmissionText();
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Copied! Paste this directly into Canvas or Blackboard.');
      setTimeout(() => setCopyStatus(''), 4000);
    } catch {
      setCopyStatus('Failed to copy. Please manually copy the summary.');
    }
  };

  return (
    <div className={`bg-[#090d16] text-slate-100 font-sans selection:bg-blue-600 selection:text-white overflow-x-hidden max-w-full ${platformMode === 'solo' ? 'lg:min-h-screen pb-0' : 'min-h-screen pb-16'}`}>
      {/* Global Header */}
      <Header
        authSession={platformMode === 'live' ? null : authSession}
        onSignOut={handleSignOut}
        onOpenSignIn={() => setPlatformMode('live')}
        completedRoundsCount={completedRoundsCount}
        totalRounds={totalRounds}
        currentWeek={platformMode === 'live' ? undefined : currentWeek}
        allWeeks={platformMode === 'live' ? [] : WEEKS}
        onSelectWeek={(id) => {
          setActiveWeekId(id);
          setActiveRoundNum(1);
        }}
        currentMode={platformMode}
        onSelectMode={setPlatformMode}
        soloModuleId={soloModuleId}
        soloNodeLabel={soloNodeLabel}
        soloGameIndex={soloGameIndex}
        totalSoloGames={totalSoloGames}
        completedSoloGamesCount={completedSoloGamesCount}
        sandboxGameId={sandboxGameId}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 mt-4 sm:mt-5 max-w-full">

        {platformMode === 'live' ? (
          <FirebaseLiveClass />
        ) : platformMode === 'solo' ? (
          <SoloLabView
            allGames={WEEKS}
            onOpenWhatIfSandbox={(id) => {
              setSandboxGameId(id);
              setPlatformMode('sandbox');
            }}
            onSwitchToLiveClass={() => setPlatformMode('live')}
            onModuleChange={(id, label, gameIndex, totalGames, completedCount) => {
              setSoloModuleId(id);
              if (label) setSoloNodeLabel(label);
              if (gameIndex) setSoloGameIndex(gameIndex);
              if (totalGames) setTotalSoloGames(totalGames);
              if (completedCount !== undefined) setCompletedSoloGamesCount(completedCount);
            }}
            studentId={studentInfo.id || authSession?.id || 'default_student'}
          />
        ) : platformMode === 'sandbox' ? (
          <div className="space-y-5">
            {/* Unboxed Laboratory Workspace Bar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  <span className="text-sky-400 font-semibold">What-If Lab</span>
                  <span>·</span>
                  <span>28 Models</span>
                  <span className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline">Real-Time Equilibrium Solver</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-50 tracking-tight">
                  Interactive Parameter Sandbox
                </h1>
              </div>

              <div className="flex items-center gap-3 self-stretch lg:self-auto w-full lg:w-auto">
                <label htmlFor="sandbox-model-select" className="text-xs font-medium text-slate-400 shrink-0 hidden sm:inline">
                  Model
                </label>
                <select
                  id="sandbox-model-select"
                  value={sandboxGameId}
                  onChange={(e) => setSandboxGameId(parseInt(e.target.value, 10))}
                  className="w-full sm:w-80 md:w-96 bg-[#111827] hover:bg-[#172033] text-slate-100 font-medium text-xs sm:text-[13px] px-3.5 py-2.5 rounded-xl border border-white/[0.12] cursor-pointer focus:outline-none focus:border-sky-400 transition-colors"
                  aria-label="Select Game Model"
                >
                  {CURRICULUM_TIERS.map(tier => (
                    <optgroup key={tier.tierTitle} label={tier.tierTitle}>
                      {tier.entries.map(e => (
                        <option key={e.internalId} value={e.internalId}>
                          Game {e.curriculumNumber}: {e.shortTitle}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <optgroup label="General Tools & Scratchpads">
                    <option value={999}>Universal 2×2 Matrix Solver (Custom Scratchpad)</option>
                  </optgroup>
                </select>
              </div>
            </div>
            <WhatIfSandbox
              key={sandboxGameId}
              game={
                sandboxGameId === 999
                  ? {
                      id: 999,
                      title: "Universal 2×2 Matrix & Mixed Nash Solver",
                      shortTitle: "2×2 Matrix Solver",
                      category: "General Tool",
                      icon: "⚖️",
                      keyTakeaway: "Analyze any arbitrary 2x2 normal-form payoff matrix with real-time pure and mixed strategy Nash equilibrium solvers.",
                      purpose: "Analyze any arbitrary 2x2 normal-form payoff matrix with real-time pure and mixed strategy Nash equilibrium solvers.",
                      strategies: "Player 1 (Row) and Player 2 (Col) binary choices.",
                      payoffs: "Custom numerical payoffs.",
                      instructions: ["Drag the sliders or select a preset to analyze any custom 2x2 game."],
                      fields: [],
                      calculate: () => null
                    }
                  : WEEKS.find(w => w.id === sandboxGameId) || WEEKS[0]
              }
            />
          </div>
        ) : !authSession || authSession.role === 'guest' ? (
          /* Guest attempted to enter Live Class without Room Session */
          <div className="max-w-md mx-auto my-12 bg-[#111827] border border-white/[0.08] rounded-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-600/15 border border-blue-400/30 text-sky-400 flex items-center justify-center text-xl font-bold font-mono">
              Γ
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-50">Join Live Classroom Session</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Enter your room PIN and student name to participate in synchronized multiplayer rounds with your class.
              </p>
            </div>
            <div className="pt-1 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setIsLiveSignInOpen(true)}
                className="w-full min-h-[44px] py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Enter Room PIN &amp; Join Class
              </button>
              <button
                type="button"
                onClick={() => setPlatformMode('solo')}
                className="w-full min-h-[44px] py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-white/[0.08] transition-colors cursor-pointer"
              >
                Return to Solo Lab
              </button>
            </div>
          </div>
        ) : authSession.role === 'instructor' ? (
          /* Instructor Console View */
          <InstructorDashboard
            currentWeek={currentWeek}
            onSelectWeek={setActiveWeekId}
            allWeeks={WEEKS}
            currentRound={activeRoundNum > totalRounds ? totalRounds : activeRoundNum}
            onSelectRound={setActiveRoundNum}
            totalRounds={totalRounds}
            onSetTotalRounds={setTotalRounds}
          />
        ) : (
          /* Mobile-First Student Experience */
          <StudentMobileView
            currentWeek={currentWeek}
            allWeeks={WEEKS}
            currentWeekRounds={currentWeekRounds}
            activeRoundNum={activeRoundNum}
            setActiveRoundNum={setActiveRoundNum}
            onFieldChange={handleFieldChange}
            onLockStep1={handleLockStep1}
            onLockStep2={handleLockStep2}
            reflection={reflections[activeWeekId] || ''}
            onReflectionChange={handleReflectionChange}
            onCopySubmission={handleCopySubmission}
            copyStatus={copyStatus}
            studentInfo={studentInfo}
            authSession={authSession}
            onSelectWeek={(id) => {
              setActiveWeekId(id);
              setActiveRoundNum(1);
            }}
            totalRounds={totalRounds}
            onFillFreshTrial={handleFillFreshTrial}
            onResetTrial={handleResetTrial}
          />
        )}
      </main>

      {/* Live Classroom Sign-In Modal */}
      {isLiveSignInOpen && (
        <SignInPortal
          isModal={true}
          initialStudentInfo={studentInfo}
          onClose={() => setIsLiveSignInOpen(false)}
          onEnterAsGuest={() => setIsLiveSignInOpen(false)}
          onSignIn={(session) => {
            handleSignIn(session);
            setPlatformMode('live');
            setIsLiveSignInOpen(false);
          }}
        />
      )}
    </div>
  );
}
