import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceVitalState,
  applyDailyLifeActionLocal,
  createInitialVitalState,
  DEFAULT_VITALS,
  deriveLocomotionModifiers,
  getFoodItem,
  getGymActivity,
  listFoodForCity,
  listGymForCity,
  PHASE2_FOOD_CATALOGUE,
  PHASE2_GYM_CATALOGUE,
  PHASE2_VITALS_SCHEMA,
  tickVitals,
} from './index';

test('tickVitals decays needs gradually over wall-clock time and protects health above critical', () => {
  const afterOneHour = tickVitals({ ...DEFAULT_VITALS }, 3600);
  assert.ok(afterOneHour.hunger < DEFAULT_VITALS.hunger, 'hunger decays over 1h');
  assert.ok(afterOneHour.hydration < DEFAULT_VITALS.hydration, 'hydration decays over 1h');
  assert.ok(afterOneHour.sleep < DEFAULT_VITALS.sleep, 'sleep decays over 1h');
  assert.ok(afterOneHour.hygiene < DEFAULT_VITALS.hygiene, 'hygiene decays over 1h');
  assert.ok(afterOneHour.health >= DEFAULT_VITALS.health, 'health must not drain when needs are healthy');

  const criticalVitals = {
    ...DEFAULT_VITALS,
    hunger: 10,
    hydration: 8,
    sleep: 12,
    health: 80,
  };
  const afterCriticalHour = tickVitals(criticalVitals, 3600);
  assert.ok(afterCriticalHour.health < 80, 'health drains gradually when hunger/hydration/sleep are critical');
});

test('deriveLocomotionModifiers slows walk and disables sprint under fatigue or dehydration', () => {
  const healthy = deriveLocomotionModifiers({ ...DEFAULT_VITALS });
  assert.equal(healthy.sprintAllowed, true);
  assert.equal(healthy.walkMul, 1.0);
  assert.equal(healthy.postureState, 'steady');

  const lowEnergy = deriveLocomotionModifiers({ ...DEFAULT_VITALS, energy: 24 });
  assert.equal(lowEnergy.sprintAllowed, false);
  assert.equal(lowEnergy.walkMul, 0.82);
  assert.equal(lowEnergy.postureState, 'fatigued');
  assert.ok(lowEnergy.reason && lowEnergy.reason.length > 0);

  const exhausted = deriveLocomotionModifiers({ ...DEFAULT_VITALS, energy: 10, hydration: 12 });
  assert.equal(exhausted.sprintAllowed, false);
  assert.equal(exhausted.walkMul, 0.65);
  assert.equal(exhausted.postureState, 'exhausted');
});

test('city food and gym catalogues provide distinct city items with zero currency fields', () => {
  const lagosFood = listFoodForCity('lagos');
  const londonFood = listFoodForCity('london');
  const atlantaFood = listFoodForCity('atlanta');

  assert.ok(lagosFood.some((f) => f.itemId === 'food.lagos.jollof_plantain'));
  assert.ok(!lagosFood.some((f) => f.itemId === 'food.london.flat_white'));
  assert.ok(londonFood.some((f) => f.itemId === 'food.london.flat_white'));
  assert.ok(atlantaFood.some((f) => f.itemId === 'food.atlanta.peach_iced_tea'));
  assert.ok(getFoodItem('food.global.stove_simple_meal'));
  assert.ok(getFoodItem('food.global.home_leftovers'));

  assert.ok(listGymForCity('lagos').some((g) => g.activityId === 'gym.lagos.island_boxing'));
  assert.ok(listGymForCity('london').some((g) => g.activityId === 'gym.london.shoreditch_yoga'));
  assert.ok(listGymForCity('atlanta').some((g) => g.activityId === 'gym.atlanta.peachtree_basketball'));
  assert.ok(getGymActivity('stretch'));

  // Strict TRC wallet/currency isolation check
  for (const item of PHASE2_FOOD_CATALOGUE) {
    assert.equal('price' in item, false, 'Phase 2 food items must not carry price/currency fields');
    assert.equal('cost' in item, false, 'Phase 2 food items must not carry cost fields');
  }
  for (const act of PHASE2_GYM_CATALOGUE) {
    assert.equal('price' in act, false, 'Phase 2 gym activities must not carry price fields');
  }
});

test('applyDailyLifeActionLocal enforces revision checks, idempotency, city scoping, and daily actions', () => {
  const baseIso = '2026-12-15T12:00:00.000Z';
  let state = createInitialVitalState('japa-char-001', 'lagos', 12.0, baseIso);
  state.vitals.hunger = 45;
  state.vitals.hygiene = 40;
  state.vitals.sleep = 42;
  state.vitals.energy = 60;
  assert.equal(state.schema, PHASE2_VITALS_SCHEMA);

  // 1. Revision conflict rejection
  const badRev = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-bad-rev',
    expectedRevision: 99,
    actionType: 'hygiene',
    clientAtIso: baseIso,
    worldTimeOfDay: 12.0,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(badRev.ok, false);
  assert.equal(badRev.rejectCode, 'revision_conflict');

  // 2. Wrong city food rejection
  const wrongCity = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-wrong-city',
    expectedRevision: state.revision,
    actionType: 'drink',
    itemId: 'food.london.flat_white',
    clientAtIso: baseIso,
    worldTimeOfDay: 12.0,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(wrongCity.ok, false);
  assert.equal(wrongCity.rejectCode, 'wrong_city');

  // 3. Valid Lagos meal
  const ate = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-eat-1',
    expectedRevision: state.revision,
    actionType: 'eat',
    itemId: 'food.lagos.jollof_plantain',
    clientAtIso: '2026-12-15T12:01:00.000Z',
    worldTimeOfDay: 12.1,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(ate.ok, true);
  assert.equal(ate.state.revision, state.revision + 1);
  assert.ok(ate.state.vitals.hunger > state.vitals.hunger);
  state = ate.state;

  // 4. Idempotency replay returns ok without double-applying
  const replay = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-eat-1',
    expectedRevision: state.revision - 1,
    actionType: 'eat',
    itemId: 'food.lagos.jollof_plantain',
    clientAtIso: '2026-12-15T12:01:05.000Z',
    worldTimeOfDay: 12.1,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(replay.ok, true);
  assert.equal(replay.state.revision, state.revision);

  // 5. Shower restores hygiene
  const shower = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-shower-1',
    expectedRevision: state.revision,
    actionType: 'hygiene',
    clientAtIso: '2026-12-15T12:02:00.000Z',
    worldTimeOfDay: 12.2,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(shower.ok, true);
  assert.ok(shower.state.vitals.hygiene > state.vitals.hygiene);
  state = shower.state;

  // 6. Gym session advances fitnessProgress and rolls over +1 fitness gradually
  state = { ...state, fitnessProgress: 80 };
  const gym = applyDailyLifeActionLocal(state, {
    idempotencyKey: 'k-gym-1',
    expectedRevision: state.revision,
    actionType: 'gym_session',
    activityId: 'gym.lagos.island_boxing',
    clientAtIso: '2026-12-15T12:03:00.000Z',
    worldTimeOfDay: 12.3,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(gym.ok, true);
  assert.equal(gym.state.vitals.fitness, state.vitals.fitness + 1);
  assert.ok(gym.state.vitals.energy < state.vitals.energy);

  // 7. Cooldown blocks immediate repeat of same workout
  const repeatFast = applyDailyLifeActionLocal(gym.state, {
    idempotencyKey: 'k-gym-2',
    expectedRevision: gym.state.revision,
    actionType: 'gym_session',
    activityId: 'gym.lagos.island_boxing',
    clientAtIso: '2026-12-15T12:03:02.000Z',
    worldTimeOfDay: 12.3,
    cityId: 'lagos',
    districtId: 'lagos_vi_waterfront',
  });
  assert.equal(repeatFast.ok, false);
  assert.equal(repeatFast.rejectCode, 'cooldown');

  // 8. advanceVitalState prunes expired effects cleanly
  const later = advanceVitalState(gym.state, '2026-12-15T16:00:00.000Z', 16.0);
  assert.equal(later.activeEffects.length, 0);
});
