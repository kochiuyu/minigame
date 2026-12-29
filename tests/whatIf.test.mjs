import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auctionBids, auctionPreview, beachShares, carMarket, cuttingProfit, evaluateGameVerdict,
  fisheryStock, profitText, publicPool, ultimatumSplit,
} from '../src/components/sandbox/missionEngine.ts';

test('the sale price is what the winner pays, including when the user loses', () => {
  assert.deepEqual(auctionPreview(7, 8, 5, true), { outcome: 'Won', price: 5, profit: 2 });
  assert.deepEqual(auctionPreview(7, 8, 5, false), { outcome: 'Won', price: 8, profit: -1 });
  assert.deepEqual(auctionPreview(7, 4, 9, true), { outcome: 'Outbid', price: 4, profit: 0 });
  assert.deepEqual(auctionPreview(7, 4, 9, false), { outcome: 'Outbid', price: 9, profit: 0 });
  assert.deepEqual(auctionPreview(7, 9, 7, true), { outcome: 'Won', price: 7, profit: 0 });
  assert.equal(profitText(0), '$0.00');
  assert.equal(profitText(-2.25), '−$2.25');
});

test('ties halve gains and losses, and the graph and readout use exactly the same values', () => {
  for (const rule of [false, true]) {
    assert.deepEqual(auctionPreview(7, 6.5, 6.5, rule), { outcome: 'Tied', price: 6.5, profit: 0.25 });
    assert.equal(auctionPreview(7, 8.5, 8.5, rule).profit, -0.75);
    assert.equal(auctionPreview(7, 7, 7, rule).profit, 0);
    const bars = auctionBids(7, 6.5, rule);
    assert.equal(bars.length, 25);
    for (const [index, {bid, ...result}] of bars.entries()) {
      assert.equal(bid, index / 2);
      assert.deepEqual(result, auctionPreview(7, bid, 6.5, rule));
    }
  }
});

test('truthful second-price bidding weakly dominates over the entire displayed bid grid', () => {
  let strictImprovement = false;
  let anotherBestReply = false;
  for (let value = 1; value <= 10; value += 0.5) {
    for (let rival = 0; rival <= 12; rival += 0.5) {
      const truthful = auctionPreview(value, value, rival, true).profit;
      for (const {bid, profit} of auctionBids(value, rival, true)) {
        assert.ok(truthful >= profit, JSON.stringify({value, rival, bid, profit}));
        if (bid !== value && truthful === profit) anotherBestReply = true;
        if (truthful > profit) strictImprovement = true;
      }
    }
  }
  assert.ok(strictImprovement && anotherBestReply);
});

test('second-price feedback distinguishes an equal payoff from a costly deviation', () => {
  const assess = (myBid, competitorBid) => evaluateGameVerdict(7, { trueVal: 7, myBid, competitorBid });
  assert.match(assess(7, 7).verdictHeadline, /weakly dominant/i);
  assert.match(assess(9, 6).verdictHeadline, /same profit/i);
  assert.match(assess(9, 8).verdictHeadline, /\$1\.00 more/);
  assert.match(assess(5, 6).verdictHeadline, /\$1\.00 more/);
  assert.match(assess(6, 6).verdictHeadline, /\$0\.50 more/);
  assert.match(assess(8, 8).verdictHeadline, /\$0\.50 more/);
});

test('first-price feedback allows more than one best reply and never assumes a universal discount', () => {
  const assess = (myBid, competitorBid) => evaluateGameVerdict(8, { trueVal: 7, myBid, competitorBid });
  assert.equal(assess(6, 6).isSolved, true);
  assert.equal(assess(6.5, 6).isSolved, true);
  assert.equal(assess(7, 6).isSolved, false);
  assert.equal(assess(6, 9).isSolved, true);
  assert.equal(assess(12, 12).isSolved, false);
});

test('common-value feedback follows the actual lease value and rival bid', () => {
  const assess = (myBid, competitorBid) => evaluateGameVerdict(24, { trueVal: 50, myBid, competitorBid });
  assert.match(assess(52, 48).explanation, /−\$2\.00/);
  assert.match(assess(52, 52).explanation, /−\$1\.00/);
  assert.match(assess(48, 48).explanation, /\+\$1\.00/);
  assert.equal(assess(48, 52).statusText, 'Outbid');
  assert.match(assess(50, 45).verdictHeadline, /break even/);
});

test('the two-player pool gives each student half the return and breaks even at 2', () => {
  assert.deepEqual(publicPool(20, 10, 1.6), {
    total: 30, privateReturn: 0.8, sharedReturn: 24, myPayoff: 24, peerPayoff: 34,
  });
  for (const multiplier of [1, 1.6, 2, 2.5, 3]) {
    const before = publicPool(10, 12, multiplier);
    const after = publicPool(11, 12, multiplier);
    assert.ok(Math.abs(after.myPayoff - before.myPayoff - (multiplier / 2 - 1)) < 1e-8);
    assert.equal(evaluateGameVerdict(12, { multiplier }).isSolved, multiplier >= 2);
  }
  assert.match(evaluateGameVerdict(12, { multiplier: 2 }).verdictHeadline, /stays the same/);
});

test('offer thresholds, including exact equality, always agree with both payoffs', () => {
  for (let minimum = 1; minimum <= 5; minimum += 0.5) {
    for (let offer = 0.5; offer <= 9.5; offer += 0.5) {
      const split = ultimatumSplit(offer, minimum);
      assert.equal(split.willAccept, evaluateGameVerdict(16, { propose: offer, mao: minimum }).isSolved);
      assert.equal(split.proposer + split.responder, offer >= minimum ? 10 : 0);
      assert.equal(split.responder, offer >= minimum ? offer : 0);
    }
  }
});

test('moving across a rival flips the beach shares, even at half-kilometer boundaries', () => {
  for (let x = 0; x <= 100; x++) {
    for (let y = 0; y <= 100; y++) {
      const { p1Share, p2Share } = beachShares(x, y);
      assert.equal(p1Share + p2Share, 100);
      assert.equal(p1Share, beachShares(y, x).p2Share);
      if (x === y) assert.equal(p1Share, 50);
    }
  }
  assert.equal(beachShares(12, 25).p1Share, 18.5);
  assert.equal(beachShares(25, 12).p1Share, 81.5);
});

test('used-car feedback distinguishes no trade, zero profit and full market coverage', () => {
  for (const offer of [1000, 2000]) {
    assert.deepEqual(carMarket(offer), { sellerShare: 0, avgQuality: null, buyerValue: null, buyerProfit: 0 });
    assert.equal(evaluateGameVerdict(28, { buyerPrice: offer }).isSolved, false);
  }
  assert.equal(carMarket(2500).buyerProfit, 200);
  assert.equal(carMarket(3000).buyerProfit, 0);
  assert.equal(carMarket(6000).buyerProfit, -1200);
  assert.equal(carMarket(8000).sellerShare, 1);
  assert.equal(carMarket(9000).buyerValue, 6000);
  assert.equal(evaluateGameVerdict(28, { buyerPrice: 6000 }).isSolved, false);
});

test('cooperation, entry and price feedback cover indifference and switching moves', () => {
  assert.equal(evaluateGameVerdict(1, { reward: 3, temptation: 3, sucker: 0, punishment: 1 }).isSolved, true);
  assert.equal(evaluateGameVerdict(1, { reward: 2, temptation: 3, sucker: 1, punishment: 1 }).isSolved, false);
  assert.equal(evaluateGameVerdict(2, { costToEnter: 2, firstMove: 'Launch' }).isSolved, true);
  assert.equal(evaluateGameVerdict(2, { costToEnter: 2, firstMove: 'Wait' }).isSolved, false);
  assert.equal(cuttingProfit(1, true), 1);
  assert.equal(cuttingProfit(1, false), 2.5);
  assert.equal(evaluateGameVerdict(3, { highMargin: 3, lowMargin: 1 }).isSolved, true);
  assert.equal(evaluateGameVerdict(3, { highMargin: 2, lowMargin: 3, hasPriceMatchPolicy: true }).isSolved, false);
  assert.equal(evaluateGameVerdict(6, { delta: 0.45, temptation: 3, punishment: 3 }).isSolved, false);
  assert.match(evaluateGameVerdict(6, { delta: 0.5 }).verdictHeadline, /equal/);
  assert.match(evaluateGameVerdict(15, { resourceVal: 12, injuryCost: 12 }).verdictHeadline, /zero/);
});

test('the stock displayed in the fishery stays within the one-season model', () => {
  assert.equal(fisheryStock(0), 100);
  assert.equal(fisheryStock(6), 64);
  assert.equal(fisheryStock(12), 28);
  assert.equal(fisheryStock(20), 0);
});
