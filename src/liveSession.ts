import type { Assignment, RoomConfig } from './liveMatch';

export type ConnectionState = 'Offline' | 'Connecting' | 'Reconnecting' | 'Connected';

export function connectionState(online: boolean, connected: boolean, previouslyConnected: boolean): ConnectionState {
  if (!online) return 'Offline';
  if (connected) return 'Connected';
  return previouslyConnected ? 'Reconnecting' : 'Connecting';
}

// A browser can report a working network while the classroom itself is unreachable.
export function connectionNotice(connection: ConnectionState, signedIn: boolean, slow: boolean): string | null {
  if (connection === 'Connected' || (connection === 'Connecting' && !slow)) return null;
  if (signedIn) return 'Live updates and new submissions are paused. Keep this page open while we reconnect.';
  return connection === 'Offline'
    ? 'Joining needs a connection. You can still practice below.'
    : 'Still trying to reach the classroom. Check your connection or practice with a bot below.';
}

// A response needs an earlier offer. A late player cannot take over a five-turn match.
export function canJoinRound(config: RoomConfig): boolean {
  if (config.phase !== 'playing') return false;
  if (config.gameId === 6) return (config.repeatedTurn ?? 1) === 1;
  return !([2, 5, 10, 16, 19, 28, 30].includes(config.gameId) && config.step === 'respond');
}

export type WriteState = 'idle' | 'pending' | 'failed';

export type StudentStatus = {
  title: string;
  detail?: string;
  ready?: boolean;
};

export function studentStatus({
  config, hasAlias, enrolled, assignment, registration, matching, roleLabel, groupCapacity,
}: {
  config: RoomConfig | null | undefined;
  hasAlias: boolean;
  enrolled: boolean | undefined;
  assignment: Assignment | null | undefined;
  registration: WriteState;
  matching: WriteState;
  roleLabel?: string | null;
  groupCapacity: number;
}): StudentStatus | null {
  if (config === undefined) return { title: 'Checking the classroom…' };
  if (!config) return {
    title: 'Waiting for the class to open',
    detail: 'Keep this page open. You’ll join automatically when the instructor starts the class.',
  };
  // Reports are readable even when a student has left the active roster.
  if (config.phase === 'finished') return null;
  if (enrolled === undefined || registration === 'pending') return { title: 'Joining the class…' };
  if (!enrolled) {
    if (!hasAlias) return { title: 'Choose an alias', detail: 'Leave and join again with a classroom alias.' };
    if (registration === 'failed') return { title: 'Couldn’t join the class', detail: 'Check your connection and try again.' };
    return { title: 'Joining the class…' };
  }
  if (config.phase === 'lobby') {
    const next = config.gameId === 11 ? 'start the classwide contest'
      : config.gameId === 12 ? 'make groups of four' : 'pair the class';
    return { title: 'You’re in', ready: true, detail: `Waiting for the instructor to ${next}. Your round will open here automatically.` };
  }
  if (config.phase !== 'playing') return null;
  if (assignment === undefined || matching === 'pending') return { title: 'Checking your place in the round…' };
  if (!assignment || assignment.round !== config.round) {
    if (!canJoinRound(config)) {
      return {
        title: 'This round is already under way',
        detail: config.totalRounds && config.round === config.totalRounds
          ? 'This is the last round. Stay here for the class results.'
          : 'Stay here to join the next round automatically.',
      };
    }
    if (matching === 'failed') return { title: 'Couldn’t join this round', detail: 'Try again or ask the instructor for help.' };
    return { title: config.gameId === 11 ? 'Joining the classwide contest…' : config.gameId === 12 ? 'Finding your group…' : 'Finding your partner…' };
  }

  if (assignment.kind === 'class') return { title: 'Classwide contest', detail: 'Your guess counts toward the class average.', ready: true };
  if (assignment.kind === 'group') {
    const size = assignment.groupSize ?? 1;
    const bots = Math.max(0, groupCapacity - size);
    return {
      title: `Group of ${groupCapacity}`,
      detail: size === 1 ? `You share a pool with ${bots} random bots.`
        : `You share a pool with ${size - 1} classmate${size === 2 ? '' : 's'}${bots ? ` and ${bots} random bot${bots === 1 ? '' : 's'}` : ''}.`,
      ready: true,
    };
  }
  const bot = assignment.kind === 'bot';
  return {
    title: bot ? 'Paired with a random bot' : `Paired with ${assignment.opponentAlias}`,
    detail: [roleLabel && `You play as ${roleLabel}.`, bot && 'This round counts toward your class score.'].filter(Boolean).join(' '),
    ready: true,
  };
}
