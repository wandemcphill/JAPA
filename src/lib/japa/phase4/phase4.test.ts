import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPhase4ActionLocal,
  createInitialRelationshipsState,
  PHASE4_RELATIONSHIPS_SCHEMA,
  PHASE4_STARTER_BONDS,
  SOCIAL_VENUES_CATALOGUE,
  toPhase4HudSlice,
} from './index';

const NOW = '2026-12-15T15:00:00.000Z';

test('Phase 4 adult-only guard blocks underage player and underage bond subjects', () => {
  const state = createInitialRelationshipsState('char_01', 'lagos', 26, NOW);

  const underagePlayer = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_underage_player',
    expectedRevision: state.revision,
    actionType: 'social_interact',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    playerAgeYears: 17,
    subjectId: 'npc_lagos_adaora',
    interactionKind: 'converse',
  });
  assert.equal(underagePlayer.ok, false);
  assert.equal(underagePlayer.rejectCode, 'underage');

  const underageSubject = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_underage_subject',
    expectedRevision: state.revision,
    actionType: 'add_bond',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectProfile: {
      subjectId: 'sub_minor',
      displayName: 'Young Person',
      ageYears: 16,
      occupation: 'Student',
      cityId: 'lagos',
    },
  });
  assert.equal(underageSubject.ok, false);
  assert.equal(underageSubject.rejectCode, 'underage');

  for (const bond of PHASE4_STARTER_BONDS) {
    assert.ok(bond.ageYears >= 18, `starter bond ${bond.subjectId} must be adult`);
  }
});

test('Phase 4 social venue hangout updates emotions, bond stats, and memory timeline', () => {
  const initial = createInitialRelationshipsState('char_01', 'lagos', 26, NOW);
  const res = applyPhase4ActionLocal(initial, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_hangout_1',
    expectedRevision: initial.revision,
    actionType: 'social_interact',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_adaora',
    interactionKind: 'venue_hangout',
    venueId: 'venue.lagos.buka_espresso',
  });

  assert.equal(res.ok, true);
  assert.equal(res.state.revision, 2);
  assert.ok(res.state.emotions.connection > initial.emotions.connection);
  assert.ok(res.state.emotions.stress < initial.emotions.stress);
  const adaora = res.state.bonds.find((b) => b.subjectId === 'npc_lagos_adaora')!;
  assert.ok(adaora.affinity > 56);
  assert.ok(adaora.trust > 58);
  assert.equal(res.state.memories.length, initial.memories.length + 1);
  assert.equal(res.memory?.venueId, 'venue.lagos.buka_espresso');
});

test('Phase 4 consent & rejection agency persists and respects boundaries', () => {
  let state = createInitialRelationshipsState('char_01', 'lagos', 26, NOW);

  // Tunde is not open to romance -> proposing dating records declined consent
  const firstAdvance = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_tunde_date_1',
    expectedRevision: state.revision,
    actionType: 'propose_stage',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_tunde',
    targetStage: 'dating',
  });
  assert.equal(firstAdvance.ok, true);
  state = firstAdvance.state;
  const tunde = state.bonds.find((b) => b.subjectId === 'npc_lagos_tunde')!;
  assert.equal(tunde.romanticConsent, 'declined');
  assert.equal(tunde.stage, 'acquaintance');

  // Repeating romantic proposal after rejection must remain rejected
  const secondAdvance = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_tunde_date_2',
    expectedRevision: state.revision,
    actionType: 'propose_stage',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_tunde',
    targetStage: 'dating',
  });
  assert.equal(secondAdvance.ok, false);
  assert.equal(secondAdvance.rejectCode, 'consent_declined');

  // Pausing romance invites in Consent & Boundaries blocks proposals even to open subjects
  const pauseRes = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_pause_romance',
    expectedRevision: state.revision,
    actionType: 'update_boundaries',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    boundaryPatch: { allowRomanceInvites: false, locationBoundary: 'off' },
  });
  assert.equal(pauseRes.ok, true);
  state = pauseRes.state;

  const blockedByBoundaries = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_adaora_date_paused',
    expectedRevision: state.revision,
    actionType: 'propose_stage',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_adaora',
    targetStage: 'dating',
  });
  assert.equal(blockedByBoundaries.ok, false);
  assert.equal(blockedByBoundaries.rejectCode, 'boundaries_disabled');
});

test('Phase 4 block/report, revision conflict, idempotency, and zero-currency invariants', () => {
  let state = createInitialRelationshipsState('char_01', 'lagos', 26, NOW);
  const blk = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_blk_1',
    expectedRevision: state.revision,
    actionType: 'toggle_block',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_emeka',
    blocked: true,
  });
  assert.equal(blk.ok, true);
  state = blk.state;

  // Replay rejected
  const replay = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_blk_1',
    expectedRevision: state.revision,
    actionType: 'toggle_block',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_emeka',
    blocked: true,
  });
  assert.equal(replay.ok, false);
  assert.equal(replay.rejectCode, 'idempotency_replay');

  // Revision conflict rejected
  const stale = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_stale_1',
    expectedRevision: 99,
    actionType: 'tick',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
  });
  assert.equal(stale.ok, false);
  assert.equal(stale.rejectCode, 'revision_conflict');

  // Interacting with blocked contact rejected
  const blockedInteract = applyPhase4ActionLocal(state, {
    schema: PHASE4_RELATIONSHIPS_SCHEMA,
    idempotencyKey: 'p4_blocked_msg',
    expectedRevision: state.revision,
    actionType: 'social_interact',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    subjectId: 'npc_lagos_emeka',
    interactionKind: 'converse',
  });
  assert.equal(blockedInteract.ok, false);
  assert.equal(blockedInteract.rejectCode, 'blocked');

  const slice = toPhase4HudSlice(state, 'local_predictive');
  assert.equal(slice.relationshipsRevision, state.revision);

  const serialized = JSON.stringify({ state, venues: SOCIAL_VENUES_CATALOGUE }).toLowerCase();
  for (const forbidden of ['trc_coin', 'wallet', 'raffle', 'salary', 'tuition', 'price']) {
    assert.equal(serialized.includes(forbidden), false, `Phase 4 must not contain ${forbidden}`);
  }
});
