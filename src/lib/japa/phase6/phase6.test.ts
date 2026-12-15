import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPhase6ActionLocal,
  createInitialSharedSocialState,
  PHASE6_ATTEND_EVENT_FAVOR_AWARD,
  PHASE6_HOST_EVENT_FAVOR_AWARD,
  PHASE6_INITIAL_FAVOR,
  PHASE6_SHARED_SCHEMA,
  SOFT_GIFTS_CATALOGUE,
  toPhase6HudSlice,
} from './index';

const NOW = '2026-12-15T15:00:00.000Z';

test('Phase 6 host event, attend event, and send soft gift record durable favor ledger entries', () => {
  let state = createInitialSharedSocialState('char_01', 'lagos', NOW);
  assert.equal(state.favorBalance, PHASE6_INITIAL_FAVOR);

  // Attend existing Lagos shared event
  const attend = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_attend_1',
    expectedRevision: state.revision,
    actionType: 'attend_event',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    characterName: 'Adaeze Okafor',
    eventId: 'evt_lagos_vi_coffee_circle',
  });
  assert.equal(attend.ok, true);
  state = attend.state;
  assert.equal(state.favorBalance, PHASE6_INITIAL_FAVOR + PHASE6_ATTEND_EVENT_FAVOR_AWARD);
  assert.equal(attend.ledgerEntry?.kind, 'attend_event');

  // Cannot double-attend same event
  const doubleAttend = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_attend_2',
    expectedRevision: state.revision,
    actionType: 'attend_event',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    characterName: 'Adaeze Okafor',
    eventId: 'evt_lagos_vi_coffee_circle',
  });
  assert.equal(doubleAttend.ok, false);
  assert.equal(doubleAttend.rejectCode, 'already_attending');

  // Host a new shared event
  const hosted = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_host_1',
    expectedRevision: state.revision,
    actionType: 'host_event',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    characterName: 'Adaeze Okafor',
    hostEventPayload: {
      title: 'Crescent Sunset Tea Salon',
      venueLabel: 'Buka & Espresso Corner',
      category: 'community_circle',
      description: 'Neighbors swapping stories across Lagos, London, and Atlanta.',
    },
  });
  assert.equal(hosted.ok, true);
  state = hosted.state;
  assert.equal(
    state.favorBalance,
    PHASE6_INITIAL_FAVOR + PHASE6_ATTEND_EVENT_FAVOR_AWARD + PHASE6_HOST_EVENT_FAVOR_AWARD,
  );
  assert.equal(hosted.ledgerEntry?.kind, 'host_event');

  // Send a soft gift -> deducts Favor & appends immutable ledger entry
  const beforeGiftFavor = state.favorBalance;
  const giftRes = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_gift_1',
    expectedRevision: state.revision,
    actionType: 'send_soft_gift',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    giftId: 'gift.lagos.zobo_pitcher',
    recipientId: 'npc_lagos_adaora',
    recipientName: 'Adaora Nwosu',
    giftNote: 'Thanks for the warm welcome to VI!',
  });
  assert.equal(giftRes.ok, true);
  state = giftRes.state;
  assert.equal(state.favorBalance, beforeGiftFavor - 3);
  assert.equal(state.giftHistory.length, 1);
  assert.equal(giftRes.ledgerEntry?.deltaFavor, -3);

  // Replay with same idempotencyKey cannot double-spend
  const replayGift = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_gift_1',
    expectedRevision: state.revision,
    actionType: 'send_soft_gift',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    giftId: 'gift.lagos.zobo_pitcher',
    recipientId: 'npc_lagos_adaora',
    recipientName: 'Adaora Nwosu',
  });
  assert.equal(replayGift.ok, false);
  assert.equal(replayGift.rejectCode, 'idempotency_replay');
  assert.equal(state.favorBalance, beforeGiftFavor - 3);
});

test('Phase 6 enforces insufficient_favor guard, wrong_city guard, and strict favor-only vocabulary', () => {
  const state = {
    ...createInitialSharedSocialState('char_01', 'lagos', NOW),
    favorBalance: 1,
  };

  const tooCostly = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_insufficient',
    expectedRevision: state.revision,
    actionType: 'send_soft_gift',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    giftId: 'gift.global.home_cooked_plate',
    recipientId: 'npc_lagos_adaora',
    recipientName: 'Adaora Nwosu',
  });
  assert.equal(tooCostly.ok, false);
  assert.equal(tooCostly.rejectCode, 'insufficient_favor');

  const wrongCity = applyPhase6ActionLocal(state, {
    schema: PHASE6_SHARED_SCHEMA,
    idempotencyKey: 'p6_wrong_city',
    expectedRevision: state.revision,
    actionType: 'attend_event',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    eventId: 'evt_london_redchurch_exchange',
  });
  assert.equal(wrongCity.ok, false);
  assert.equal(wrongCity.rejectCode, 'wrong_city');

  const hud = toPhase6HudSlice(state, 'local_predictive');
  assert.equal(hud.favorLabel, 'Favor');

  // Strict zero-Coin / zero-wallet / zero-price verification
  const serialized = JSON.stringify({ state, gifts: SOFT_GIFTS_CATALOGUE, hud }).toLowerCase();
  for (const forbidden of ['trc_coin', 'coin', 'wallet', 'raffle', 'salary', 'tuition', 'price']) {
    assert.equal(serialized.includes(forbidden), false, `Phase 6 must not contain "${forbidden}"`);
  }
});
