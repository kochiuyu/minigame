import assert from 'node:assert/strict';
import test from 'node:test';
import { canJoinRound, connectionNotice, connectionState, studentStatus } from '../src/liveSession.ts';

const lobby = { gameId: 1, round: 1, totalRounds: 2, phase: 'lobby' };
const playing = { ...lobby, phase: 'playing' };
const pair = { round: 1, kind: 'student', opponentAlias: 'Fox', role: 'first' };
const state = (overrides = {}) => studentStatus({
  config: playing, hasAlias: true, enrolled: true, assignment: pair,
  registration: 'idle', matching: 'idle', groupCapacity: 4, ...overrides,
});

test('connection reflects the database socket as well as the browser network', () => {
  assert.equal(connectionState(true, false, false), 'Connecting');
  assert.equal(connectionState(true, true, false), 'Connected');
  assert.equal(connectionState(true, false, true), 'Reconnecting');
  assert.equal(connectionState(false, true, true), 'Offline');
  assert.equal(connectionState(true, true, true), 'Connected');
});

test('a slow classroom connection is visible before sign-in and clears when connected', () => {
  assert.equal(connectionNotice('Connecting', false, false), null);
  assert.match(connectionNotice('Connecting', false, true), /reach the classroom/);
  assert.match(connectionNotice('Reconnecting', false, false), /practice with a bot/);
  assert.match(connectionNotice('Offline', false, false), /Joining needs a connection/);
  assert.match(connectionNotice('Reconnecting', true, false), /submissions are paused/);
  assert.equal(connectionNotice('Connected', false, true), null);
  assert.equal(connectionNotice('Connected', true, true), null);
});

test('a pending read or local write does not announce a confirmed classroom seat', () => {
  assert.match(state({ config: undefined }).title, /Checking/);
  assert.match(state({ config: null }).title, /open/);
  assert.match(state({ enrolled: undefined }).title, /Joining/);
  assert.match(state({ enrolled: false, hasAlias: false }).title, /alias/);
  assert.match(state({ registration: 'pending' }).title, /Joining/);
  assert.match(state({ enrolled: false, registration: 'failed' }).title, /Couldn/);
  assert.match(state({ matching: 'pending' }).title, /Checking/);
  assert.match(state({ matching: 'failed', assignment: null }).title, /Couldn/);
  assert.match(state({ assignment: { ...pair, round: 0 } }).title, /Finding/);
  assert.match(state({ matching: 'failed' }).title, /Fox/);
});

test('lobby instructions describe the correct classroom format', () => {
  assert.match(state({ config: lobby }).detail, /pair/);
  assert.match(state({ config: { ...lobby, gameId: 11 } }).detail, /contest/);
  assert.match(state({ config: { ...lobby, gameId: 12 } }).detail, /groups of four/);
});

test('a late join never manufactures a missing first move or an earlier repeated turn', () => {
  for (const gameId of [2, 5, 10, 16, 19, 28, 30]) {
    assert.equal(canJoinRound({ ...playing, gameId, step: 'offer' }), true);
    assert.equal(canJoinRound({ ...playing, gameId, step: 'respond' }), false);
  }
  assert.equal(canJoinRound({ ...playing, gameId: 6, repeatedTurn: 1 }), true);
  const started = { ...playing, gameId: 6, repeatedTurn: 2 };
  assert.equal(canJoinRound(started), false);
  assert.match(state({ config: started, assignment: null }).detail, /next round/);
  assert.match(state({ config: { ...started, totalRounds: 1 }, assignment: null }).detail, /last round/);
  assert.equal(canJoinRound(lobby), false);
  assert.equal(canJoinRound({ ...playing, phase: 'finished' }), false);
});

test('pairing names the partner or bot, separates practice from class play and omits private data', () => {
  assert.equal(state().title, 'Paired with Fox');
  const bot = state({ assignment: { ...pair, kind: 'bot', valuation: 42, quality: 'Low' }, roleLabel: 'Buyer' });
  assert.match(bot.title, /random bot/);
  assert.match(bot.detail, /Buyer/);
  assert.match(bot.detail, /counts toward/);
  assert.doesNotMatch(JSON.stringify(bot), /42|Low/);
  assert.match(state({ assignment: { ...pair, kind: 'group', groupSize: 1 } }).detail, /3 random bots/);
  assert.match(state({ assignment: { ...pair, kind: 'group', groupSize: 3 } }).detail, /2 classmates and 1 random bot/);
  assert.match(state({ assignment: { ...pair, kind: 'class' } }).title, /Classwide/);
});

test('reports are not obscured by joining or pairing prompts', () => {
  assert.equal(state({ config: { ...playing, phase: 'finished' }, enrolled: false, assignment: null }), null);
  assert.equal(state({ config: { ...playing, phase: 'revealed' }, assignment: null }), null);
});
