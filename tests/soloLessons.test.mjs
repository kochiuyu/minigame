import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_ENTRIES } from '../src/data/curriculumOrder.ts';
import { GAME_QUICK_CHIPS } from '../src/data/gameStories.ts';
import { SOLO_LESSONS } from '../src/data/soloLessons.ts';
import { SOLO_LAB_QUIZZES } from '../src/data/soloLabQuizzes.ts';
import { getBotsForGame } from '../src/services/botEngine.ts';
import { computeWhatYouCouldHaveGot as compare } from '../src/utils/counterfactualEngine.ts';
import { auctionPreview } from '../src/components/sandbox/missionEngine.ts';

function response(gameId, botId, props = {}) {
  const bot = getBotsForGame(gameId).find(b => b.id === botId);
  assert.ok(bot, botId);
  return observedMove => bot.decide({ round: 1, history: [], totalRounds: 1, ...props, observedMove }).action;
}

test('every curriculum game has a complete briefing, opponent, theory, and three-question quiz', () => {
  const ids = new Set(CURRICULUM_ENTRIES.map(game => game.internalId));
  assert.equal(ids.size, 28);
  for (const id of ids) {
    const brief = GAME_QUICK_CHIPS[id];
    const lesson = SOLO_LESSONS[id];
    for (const field of ['role', 'choices', 'howYouWin']) assert.ok(brief?.[field]?.trim(), id + ' ' + field);
    for (const field of ['title', 'idea', 'example', 'tryNext']) assert.ok(lesson?.[field]?.trim(), id + ' ' + field);
    const bots = getBotsForGame(id);
    assert.ok(bots.length && bots.every(bot => bot.gameId === id), id + ' bots');
    assert.equal(SOLO_LAB_QUIZZES[id]?.length, 3, id + ' quiz');
    for (const item of SOLO_LAB_QUIZZES[id]) {
      assert.ok(item.question.trim() && item.explanation.trim(), item.id);
      assert.equal(item.options.length, 4, item.id);
      assert.ok(Number.isInteger(item.correctIndex) && item.options[item.correctIndex]?.trim(), item.id);
    }
  }
});

test('entrants see a launch or commitment on the first turn, not an empty history', () => {
  const follower = response(2, 'timid_follower');
  assert.equal(follower('Launch'), 'Stay Out');
  assert.equal(follower('Wait'), 'Enter');
  assert.equal(compare(2, 'Wait', 'Enter', 1, { responseTo: follower }).bestPayoff, 4);
  for (const bot of getBotsForGame(5)) {
    const rival = response(5, bot.id);
    for (const move of ['Commit', 'Stay Flexible']) assert.ok(['Enter', 'Stay Out'].includes(rival(move)));
  }
  const entrant = response(5, 'rational_rival_entrant');
  assert.equal(entrant('Commit'), 'Stay Out');
  assert.equal(entrant('Stay Flexible'), 'Enter');
  assert.equal(compare(5, 'Stay Flexible', 'Enter', 2, { responseTo: entrant }).bestActionLabel, 'Commit');
});

test('a signal changes the buyer’s response and its cost depends on quality', () => {
  const buyer = response(10, 'spence_auditor');
  assert.equal(buyer('Yes (Costly)'), 'Trust');
  assert.equal(buyer('No'), "Don't Trust");
  for (const [type, expected] of [['High Quality', 8], ['Low Quality', 5]]) {
    const result = compare(10, 'No', "Don't Trust", 3, { signalingType: type, responseTo: buyer });
    assert.equal(result.bestPayoff, expected);
  }
  assert.equal(compare(10, 'No', "Don't Trust", 3, { activeBotId: 'lemon_cynic' }).comparisonAvailable, false);
});

test('each ultimatum strategy follows its own minimum, including zero offers', () => {
  for (const [id, min] of [['homo_economicus', 0.5], ['equity_enforcer', 4.5], ['spiteful_punisher', 3], ['adaptive_negotiator', 2.5]]) {
    const responder = response(16, id);
    for (let offer = 0; offer <= 10; offer += 0.5) {
      assert.equal(responder(offer), offer >= min ? 'Accept' : 'Reject', id);
      const result = compare(16, offer, responder(offer), offer >= min ? 10 - offer : 0, { responseTo: responder });
      assert.equal(result.bestPayoff, 10 - min, id);
      assert.equal(result.isBestResponse, offer === min, id);
    }
  }
});

test('trustees react to the actual transfer and can never return more than the tripled pool', () => {
  const expectedAtEight = { gage_fair_reciprocator: 12, silas_selfish_trustee: 0, maya_generous_multiplier: 16, kip_conditional_trustee: 13.6 };
  for (const [id, returned] of Object.entries(expectedAtEight)) {
    const trustee = response(19, id);
    assert.equal(trustee(0), 0);
    assert.equal(trustee(8), returned);
    const best = Math.max(...Array.from({length: 11}, (_, sent) => 10 - sent + trustee(sent)));
    for (let sent = 0; sent <= 10; sent++) {
      assert.ok(trustee(sent) >= 0 && trustee(sent) <= sent * 3);
      const result = compare(19, sent, trustee(sent), 10 - sent + trustee(sent), { responseTo: trustee });
      assert.equal(result.bestPayoff, best, id);
    }
  }
});

test('car sellers use the purchase offer, even when a different auction value is present', () => {
  for (const [id, min, worth] of [['lemon_peach', 7500, 9000], ['lemon_clunker', 2500, 2640], ['lemon_certified', 6000, 7800]]) {
    const seller = response(28, id, { studentValuation: 8, botValuation: 4 });
    for (let offer = 1000; offer <= 9000; offer += 250) {
      assert.equal(seller(offer).startsWith('Accept'), offer >= min, id);
      const scored = offer >= min ? (worth - offer) / 100 : 0;
      const result = compare(28, offer, seller(offer), scored, { responseTo: seller, carBuyerValue: worth });
      assert.equal(result.bestPayoff, (worth - min) / 100, id);
      assert.equal(result.isBestResponse, offer === min, id);
    }
  }
});

test('sealed auctions keep private values separate and compare only legal half-dollar bids', () => {
  for (const game of [7, 8, 24]) {
    for (const bot of getBotsForGame(game)) {
      const bid = value => response(game, bot.id, { studentValuation: value, botValuation: 6 })(undefined);
      assert.equal(bid(1), bid(9), bot.id);
    }
  }
  for (const id of [7, 8]) {
    for (let value = 1; value <= 10; value++) {
      for (const other of [0, 0.9, 2, 2.5, 3.4, 6.5, 8, 10, 12]) {
        const scores = Array.from({length: 25}, (_, i) => auctionPreview(value, i / 2, other, id === 7).profit);
        const best = compare(id, 0, other, scores[0], { studentValuation: value });
        assert.equal(best.bestPayoff, Math.max(...scores));
        assert.ok(best.comparisonAvailable);
      }
    }
  }
  assert.equal(compare(8, 7.5, 7.5, 0.25, { studentValuation: 8 }).bestPayoff, 0.25);
  assert.equal(compare(24, 70, 60, -20, { cvTrueValue: 50 }).bestPayoff, 0);
});

test('the dollar auction replies to the current bid and both bidders pay on a tie', () => {
  const bid = response(25, 'dollar_escalator', {studentValuation: 8});
  assert.equal(bid(0.1), 0.2);
  assert.equal(bid(0.9), 1);
  assert.equal(bid(2.5), 2);
  assert.equal(compare(25, 0.8, 0.9, -0.8, {responseTo: bid}).bestPayoff, -0.1);
  assert.equal(compare(25, 0.9, 0.9, -0.4, {responseTo: () => 0.9}).bestPayoff, 0);
});

test('extra prices and totals in result labels are not part of the opponent’s move', () => {
  for (const [game, label, payoff] of [
    [11, '0', 5], [12, '0', 20], [14, '$11', 44.5], [21, '30 units (P: $40)', 9],
    [22, 'Location 0', 99.5], [24, '$70.00 (Bot won! True Value: $80)', 9.5],
    [26, '$98 (won +$2)', 99], [26, '$2 (minimum)', 2], [27, '4 trawlers (8 total)', 8],
  ]) {
    const result = compare(game, '', label, 0, { cvTrueValue: 80 });
    assert.equal(result.bestPayoff, payoff, label);
    assert.ok(result.comparisonAvailable, label);
  }
  assert.equal(compare(8, 4, 'Missing bid', 0, {}).comparisonAvailable, false);
});

test('centipede responds on the correct even turn and leaves unplayed steps unknown', () => {
  const next = n => response(20, 'tit_for_tat_centipede', { currentNode: n })();
  assert.deepEqual([next(2), next(4), next(6)], ['Pass', 'Pass', 'Take']);
  assert.equal(compare(20, 'Take at Node 1', 'No further move', 2, { centipedeNode: 1 }).comparisonAvailable, false);
  assert.equal(compare(20, 'Pass at Node 5', 'Take at Node 6', 5, { centipedeNode: 5 }).bestPayoff, 6);
});
