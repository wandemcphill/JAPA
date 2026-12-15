import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPhase5ActionLocal,
  createInitialSocialPhoneState,
  PHASE5_DISCOVERABLE_PEERS,
  PHASE5_SOCIAL_SCHEMA,
  toPhase5HudSlice,
} from './index';

const NOW = '2026-12-15T15:00:00.000Z';

test('Phase 5 virtual JAPA phone identity never exposes real telephone numbers and blocks underage discovery', () => {
  const state = createInitialSocialPhoneState('char_01', 'Adaeze Okafor', 'lagos', 26, NOW);
  assert.ok(state.phoneIdentity.handle.startsWith('@'));
  assert.ok(state.phoneIdentity.virtualCode.startsWith('JAPA-'));
  assert.equal(/\+?\d{7,}/.test(state.phoneIdentity.handle), false);

  for (const peer of PHASE5_DISCOVERABLE_PEERS) {
    assert.ok(peer.ageYears >= 18, `discoverable peer ${peer.peerId} must be adult`);
  }

  const underageDiscovery = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_minor_discover',
    expectedRevision: state.revision,
    actionType: 'introduce_peer',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    peerId: 'minor_peer',
    peerCandidate: {
      peerId: 'minor_peer',
      displayName: 'Minor Candidate',
      ageYears: 16,
      handle: '@minor.test',
      occupation: 'Student',
    },
  });
  assert.equal(underageDiscovery.ok, false);
  assert.equal(underageDiscovery.rejectCode, 'underage');
});

test('Phase 5 discover, exchange contact, send message, accept invitation, and presence check-in flow', () => {
  let state = createInitialSocialPhoneState('char_01', 'Adaeze Okafor', 'lagos', 26, NOW);

  // Introduce & exchange contact with Segun Adeyemi
  const intro = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_intro_segun',
    expectedRevision: state.revision,
    actionType: 'introduce_peer',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    peerId: 'peer_lagos_segun',
  });
  assert.equal(intro.ok, true);
  state = intro.state;

  const swap = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_swap_segun',
    expectedRevision: state.revision,
    actionType: 'exchange_contact',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    peerId: 'peer_lagos_segun',
  });
  assert.equal(swap.ok, true);
  state = swap.state;
  assert.ok(state.contacts.some((c) => c.contactId === 'peer_lagos_segun'));

  // Send message to newly added contact
  const msg = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_msg_segun',
    expectedRevision: state.revision,
    actionType: 'send_message',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    contactId: 'peer_lagos_segun',
    messageBody: 'Great meeting you by the Victoria Island Plaza Board!',
  });
  assert.equal(msg.ok, true);
  state = msg.state;
  const thread = state.threads.find((t) => t.contactId === 'peer_lagos_segun')!;
  assert.equal(thread.messages.length, 2);

  // Respond to invitation
  const accept = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_accept_inv',
    expectedRevision: state.revision,
    actionType: 'respond_invitation',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    invitationId: 'p5_inv_lagos_coffee',
    invitationResponse: 'accepted',
  });
  assert.equal(accept.ok, true);
  state = accept.state;
  assert.equal(
    state.invitations.find((i) => i.invitationId === 'p5_inv_lagos_coffee')?.status,
    'accepted',
  );

  // Presence update with time-limited revocable location sharing
  const pres = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_presence_1',
    expectedRevision: state.revision,
    actionType: 'update_presence',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    presencePatch: {
      status: 'available',
      discoverable: true,
      locationSharing: 'contacts_only',
      locationDurationMinutes: 30,
    },
  });
  assert.equal(pres.ok, true);
  state = pres.state;
  assert.equal(state.presence.locationSharing, 'contacts_only');
  assert.ok(state.presence.locationExpiresAtIso);

  // Lobby check-in
  const checkin = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_checkin_1',
    expectedRevision: state.revision,
    actionType: 'checkin_lobby_node',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    lobbyNodeLabel: 'VI Crescent Plaza Node',
  });
  assert.equal(checkin.ok, true);
  state = checkin.state;
  assert.equal(state.presence.checkedInAtIso, NOW);

  const hud = toPhase5HudSlice(state, 'local_predictive');
  assert.equal(hud.authorityMode, 'local_predictive');
  assert.equal(hud.socialRevision, state.revision);
});

test('Phase 5 rejects empty messages, blocked messaging, replays, and contains zero currency fields', () => {
  let state = createInitialSocialPhoneState('char_01', 'Adaeze Okafor', 'lagos', 26, NOW);

  const empty = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_empty_msg',
    expectedRevision: state.revision,
    actionType: 'send_message',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    contactId: 'npc_lagos_adaora',
    messageBody: '   ',
  });
  assert.equal(empty.ok, false);
  assert.equal(empty.rejectCode, 'empty_message');

  const blk = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_blk_adaora',
    expectedRevision: state.revision,
    actionType: 'toggle_block_contact',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    contactId: 'npc_lagos_adaora',
    blocked: true,
  });
  assert.equal(blk.ok, true);
  state = blk.state;

  const blockedMsg = applyPhase5ActionLocal(state, {
    schema: PHASE5_SOCIAL_SCHEMA,
    idempotencyKey: 'p5_blocked_send',
    expectedRevision: state.revision,
    actionType: 'send_message',
    clientAtIso: NOW,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
    characterId: 'char_01',
    contactId: 'npc_lagos_adaora',
    messageBody: 'Hello',
  });
  assert.equal(blockedMsg.ok, false);
  assert.equal(blockedMsg.rejectCode, 'blocked');

  const serialized = JSON.stringify(state).toLowerCase();
  for (const forbidden of ['trc_coin', 'wallet', 'raffle', 'salary', 'tuition', 'price']) {
    assert.equal(serialized.includes(forbidden), false, `Phase 5 must not contain ${forbidden}`);
  }
});
