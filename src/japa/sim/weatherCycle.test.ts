import test from 'node:test';
import assert from 'node:assert/strict';
import { getCityById } from '../contracts/cityCatalogue';
import {
  computeRealWorldCityTime,
  computeSkyGradientPalette,
  createInitialWeatherCycleState,
  getDayPhaseLabel,
  stepWeatherAndDayNightCycle,
} from './weatherCycle';

test('real-time day/night cycle advances time in live and fast modes, wraps 24h, and pauses cleanly', () => {
  const live = createInitialWeatherCycleState('lagos', 23.9, 'clear', false, 'live_cycle', false);
  stepWeatherAndDayNightCycle(live, { utcOffsetHours: 1, dt: 0.2 });
  assert.ok(live.timeOfDay > 23.9, 'live_cycle should advance time gently');

  // Wrap past midnight cleanly
  for (let i = 0; i < 15; i++) {
    stepWeatherAndDayNightCycle(live, { utcOffsetHours: 1, dt: 0.1 });
  }
  assert.ok(live.timeOfDay >= 0 && live.timeOfDay < 1.0, `Expected wrap past midnight, got ${live.timeOfDay}`);

  // Fast cycle advances 10x faster than live cycle
  const fast = createInitialWeatherCycleState('london', 12.0, 'clear', false, 'fast_cycle', false);
  stepWeatherAndDayNightCycle(fast, { utcOffsetHours: 0, dt: 0.2 });
  assert.ok(fast.timeOfDay > 12.2, 'fast_cycle should visibly accelerate solar progression');

  // Paused freezes the clock
  const paused = createInitialWeatherCycleState('atlanta', 18.25, 'clear', false, 'paused', false);
  stepWeatherAndDayNightCycle(paused, { utcOffsetHours: -5, dt: 0.2 });
  assert.equal(paused.timeOfDay, 18.25);
});

test('real-world clock mode reflects Lagos (UTC+1), London (UTC+0), and Atlanta (UTC-5) offsets', () => {
  // 2026-06-15T15:30:00Z
  const epochMs = Date.UTC(2026, 5, 15, 15, 30, 0);
  assert.equal(Number(computeRealWorldCityTime(1, epochMs).toFixed(2)), 16.5);
  assert.equal(Number(computeRealWorldCityTime(0, epochMs).toFixed(2)), 15.5);
  assert.equal(Number(computeRealWorldCityTime(-5, epochMs).toFixed(2)), 10.5);
});

test('dynamic weather transitions automatically across cities and respects calm-weather comfort lock', () => {
  const london = createInitialWeatherCycleState('london', 14.0, 'clear', false, 'live_cycle', true);
  london.nextWeatherShiftSec = 0.05;

  let shifted = false;
  for (let i = 0; i < 40; i++) {
    const res = stepWeatherAndDayNightCycle(london, { utcOffsetHours: 0, dt: 0.1 });
    if (res.weatherShifted) shifted = true;
    if (shifted) break;
    london.nextWeatherShiftSec = Math.min(london.nextWeatherShiftSec, 0.05);
  }
  assert.equal(shifted, true, 'dynamic weather should shift when enabled');

  // Phase 9 calm-weather comfort filter forces clear skies & no dense fog
  london.weather = 'rain';
  london.fogEnabled = true;
  stepWeatherAndDayNightCycle(london, { utcOffsetHours: 0, dt: 0.2, forceCalmClearWeather: true });
  assert.equal(london.weather, 'clear');
  assert.equal(london.fogEnabled, false);
});

test('sunset sky palette distinguishes midday, golden-hour sunset, midnight stars, and rainy fog across all 3 cities', () => {
  for (const cityId of ['lagos', 'london', 'atlanta'] as const) {
    const city = getCityById(cityId)!;
    const midday = computeSkyGradientPalette(12.5, city.lighting, 0, 0);
    const sunset = computeSkyGradientPalette(18.3, city.lighting, 0, 0);
    const midnight = computeSkyGradientPalette(0.0, city.lighting, 0, 0);
    const rainyFog = computeSkyGradientPalette(18.3, city.lighting, 1, 1);

    assert.equal(midday.phaseLabel, 'Midday');
    assert.equal(sunset.phaseLabel, 'Sunset');
    assert.equal(midnight.phaseLabel, 'Midnight');

    assert.notEqual(sunset.horizonHex, midday.horizonHex, `${cityId} sunset horizon should differ from midday`);
    assert.ok(midnight.starOpacity > 0.5 && midnight.moonOpacity > 0.5, `${cityId} clear midnight should reveal moon & stars`);
    assert.ok(rainyFog.sunDiscOpacity < sunset.sunDiscOpacity, `${cityId} rain & fog should veil sun disc`);
  }

  assert.equal(getDayPhaseLabel(6.2), 'Dawn');
  assert.equal(getDayPhaseLabel(18.25), 'Sunset');
});
