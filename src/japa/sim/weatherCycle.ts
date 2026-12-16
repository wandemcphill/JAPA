import { CityId, CityLightingPalette, WeatherMode } from '../contracts/types';
import { computeTimeOfDayState } from './interactionSystem';

export type DayNightCycleMode =
  | 'live_cycle'
  | 'fast_cycle'
  | 'real_world_clock'
  | 'paused';

export type DayPhaseLabel =
  | 'Midnight'
  | 'Dawn'
  | 'Morning'
  | 'Midday'
  | 'Afternoon'
  | 'Sunset'
  | 'Dusk'
  | 'Night';

export interface DynamicWeatherCycleState {
  cityId: CityId;
  timeOfDay: number; // 0..24
  cycleMode: DayNightCycleMode;
  dynamicWeatherEnabled: boolean;
  weather: WeatherMode;
  fogEnabled: boolean;
  /** Smooth 0..1 visual intensity for rain particles, audio, and wet asphalt */
  rainIntensity: number;
  /** Smooth 0..1 visual intensity for dense fog veil */
  fogIntensity: number;
  /** Countdown in seconds until next automatic city climate shift */
  nextWeatherShiftSec: number;
  rngState: number;
}

export interface CityClimateProfile {
  cityId: CityId;
  rainProbability: number;
  fogProbability: number;
  minShiftIntervalSec: number;
  maxShiftIntervalSec: number;
}

export const CITY_CLIMATE_PROFILES: Record<'lagos' | 'london' | 'atlanta', CityClimateProfile> = {
  lagos: {
    cityId: 'lagos',
    rainProbability: 0.34,
    fogProbability: 0.16,
    minShiftIntervalSec: 45,
    maxShiftIntervalSec: 80,
  },
  london: {
    cityId: 'london',
    rainProbability: 0.48,
    fogProbability: 0.38,
    minShiftIntervalSec: 40,
    maxShiftIntervalSec: 75,
  },
  atlanta: {
    cityId: 'atlanta',
    rainProbability: 0.28,
    fogProbability: 0.2,
    minShiftIntervalSec: 50,
    maxShiftIntervalSec: 85,
  },
};

export function getCityClimateProfile(cityId: CityId): CityClimateProfile {
  if (cityId === 'london') return CITY_CLIMATE_PROFILES.london;
  if (cityId === 'atlanta') return CITY_CLIMATE_PROFILES.atlanta;
  return CITY_CLIMATE_PROFILES.lagos;
}

/**
 * Returns game-hours elapsed per real-world second for the active cycle mode.
 * - `live_cycle`: ~0.12 hr/s (full 24h cycle in ~3.3 minutes; gently visible in real time)
 * - `fast_cycle`: 1.2 hr/s (full 24h cycle in 20 seconds for timelapse viewing)
 * - `paused` / `real_world_clock`: 0 (real_world_clock derives from UTC timestamp directly)
 */
export function getDayNightHoursPerSecond(mode: DayNightCycleMode): number {
  if (mode === 'live_cycle') return 0.12;
  if (mode === 'fast_cycle') return 1.2;
  return 0;
}

/**
 * Computes real-world local decimal hours (0..24) for a city given UTC offset and epoch ms.
 */
export function computeRealWorldCityTime(utcOffsetHours: number, nowEpochMs = Date.now()): number {
  const d = new Date(nowEpochMs);
  const utcHours =
    d.getUTCHours() +
    d.getUTCMinutes() / 60 +
    d.getUTCSeconds() / 3600;
  return (((utcHours + utcOffsetHours) % 24) + 24) % 24;
}

export function getDayPhaseLabel(timeOfDayHours: number): DayPhaseLabel {
  const h = ((timeOfDayHours % 24) + 24) % 24;
  if (h >= 5.25 && h < 7.5) return 'Dawn';
  if (h >= 7.5 && h < 11.25) return 'Morning';
  if (h >= 11.25 && h < 14.5) return 'Midday';
  if (h >= 14.5 && h < 17.25) return 'Afternoon';
  if (h >= 17.25 && h < 19.35) return 'Sunset';
  if (h >= 19.35 && h < 21.0) return 'Dusk';
  if (h >= 21.0 || h < 1.5) return 'Midnight';
  return 'Night';
}

function nextRand(state: { rngState: number }): number {
  state.rngState = (state.rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(state.rngState ^ (state.rngState >>> 15), 1 | state.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createInitialWeatherCycleState(
  cityId: CityId,
  initialTimeOfDay: number,
  initialWeather: WeatherMode,
  initialFogEnabled: boolean,
  cycleMode: DayNightCycleMode = 'live_cycle',
  dynamicWeatherEnabled = true,
): DynamicWeatherCycleState {
  const seed = cityId === 'lagos' ? 41957 : cityId === 'london' ? 88321 : 129403;
  const climate = getCityClimateProfile(cityId);
  return {
    cityId,
    timeOfDay: ((initialTimeOfDay % 24) + 24) % 24,
    cycleMode,
    dynamicWeatherEnabled,
    weather: initialWeather,
    fogEnabled: initialFogEnabled,
    rainIntensity: initialWeather === 'rain' ? 1 : 0,
    fogIntensity: initialFogEnabled ? 1 : 0,
    nextWeatherShiftSec: climate.minShiftIntervalSec + 10,
    rngState: seed,
  };
}

export interface WeatherCycleStepInput {
  utcOffsetHours: number;
  dt: number;
  nowEpochMs?: number;
  /** Respect Phase 9 low-stimulation clear-weather accessibility comfort setting */
  forceCalmClearWeather?: boolean;
}

export interface WeatherCycleStepResult {
  weatherShifted: boolean;
  shiftNotice: string | null;
}

/**
 * Advances the real-time day/night clock, smoothly interpolates rain/fog intensities,
 * and triggers authentic city-specific weather transitions when dynamicWeatherEnabled is on.
 */
export function stepWeatherAndDayNightCycle(
  state: DynamicWeatherCycleState,
  input: WeatherCycleStepInput,
): WeatherCycleStepResult {
  const safeDt = Math.min(Math.max(input.dt, 0.001), 0.2);

  // 1. Advance real-time day/night clock
  if (state.cycleMode === 'real_world_clock') {
    state.timeOfDay = computeRealWorldCityTime(input.utcOffsetHours, input.nowEpochMs);
  } else {
    const rate = getDayNightHoursPerSecond(state.cycleMode);
    if (rate > 0) {
      state.timeOfDay = (state.timeOfDay + rate * safeDt) % 24;
    }
  }

  let weatherShifted = false;
  let shiftNotice: string | null = null;

  // 2. Dynamic city weather shifts (disabled when comfort filter forces calm clear weather)
  if (input.forceCalmClearWeather) {
    state.weather = 'clear';
    state.fogEnabled = false;
  } else if (state.dynamicWeatherEnabled) {
    state.nextWeatherShiftSec -= safeDt;
    if (state.nextWeatherShiftSec <= 0) {
      const climate = getCityClimateProfile(state.cityId);
      const rRain = nextRand(state);
      const rFog = nextRand(state);
      const nextWeather: WeatherMode = rRain < climate.rainProbability ? 'rain' : 'clear';
      // Dawn/night slightly boost coastal/river mist probability
      const tod = computeTimeOfDayState(state.timeOfDay);
      const fogBoost = tod.nightLightIntensity > 0.35 || tod.sunsetFactor > 0.45 ? 0.12 : 0;
      const nextFog = rFog < climate.fogProbability + fogBoost;

      if (nextWeather !== state.weather || nextFog !== state.fogEnabled) {
        state.weather = nextWeather;
        state.fogEnabled = nextFog;
        weatherShifted = true;
        if (nextWeather === 'rain' && nextFog) {
          shiftNotice = 'Weather shift: Misty rain moving across the district.';
        } else if (nextWeather === 'rain') {
          shiftNotice = 'Weather shift: Rainfall rolling over the district.';
        } else if (nextFog) {
          shiftNotice = 'Weather shift: Atmospheric mist settling along the avenue.';
        } else {
          shiftNotice = 'Weather shift: Skies clearing across the district.';
        }
      }

      const span = climate.maxShiftIntervalSec - climate.minShiftIntervalSec;
      state.nextWeatherShiftSec = climate.minShiftIntervalSec + nextRand(state) * span;
    }
  }

  // 3. Smooth atmospheric intensity interpolation (fast enough to feel crisp on manual toggles)
  const targetRain = state.weather === 'rain' ? 1 : 0;
  const targetFog = state.fogEnabled ? 1 : 0;
  const blend = Math.min(1, safeDt * 3.2);
  state.rainIntensity += (targetRain - state.rainIntensity) * blend;
  state.fogIntensity += (targetFog - state.fogIntensity) * blend;
  if (Math.abs(state.rainIntensity - targetRain) < 0.01) state.rainIntensity = targetRain;
  if (Math.abs(state.fogIntensity - targetFog) < 0.01) state.fogIntensity = targetFog;

  return { weatherShifted, shiftNotice };
}

export interface SkyGradientPalette {
  zenithHex: number;
  horizonHex: number;
  groundHex: number;
  sunDiscHex: number;
  sunDiscOpacity: number;
  moonOpacity: number;
  starOpacity: number;
  phaseLabel: DayPhaseLabel;
}

function lerpHex(hexA: number, hexB: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const b = Math.round(ab + (bb - ab) * c);
  return (r << 16) | (g << 8) | b;
}

/**
 * Computes rich 3-stop sky dome gradient colors (zenith, warm sunset horizon, ground bounce)
 * plus sun disc, moon, and starfield visibilities for Lagos, London, and Atlanta.
 */
export function computeSkyGradientPalette(
  timeOfDay: number,
  lighting: CityLightingPalette,
  rainIntensity: number,
  fogIntensity: number,
): SkyGradientPalette {
  const tod = computeTimeOfDayState(timeOfDay);
  const rain = Math.max(0, Math.min(1, rainIntensity));
  const fog = Math.max(0, Math.min(1, fogIntensity));

  // Zenith: deep midnight navy -> vibrant city daytime blue -> dusky indigo during sunset
  let zenith = lerpHex(lighting.nightSky, lighting.noonSky, tod.daylightFactor);
  if (tod.sunsetFactor > 0.05) {
    zenith = lerpHex(zenith, 0x3b3d6e, tod.sunsetFactor * 0.62);
  }

  // Horizon: luminous warm horizon at midday, vivid amber-coral glow at sunrise/sunset
  const dayHorizon = lerpHex(lighting.noonSky, 0xdfeaf4, 0.35);
  let horizon = lerpHex(lerpHex(lighting.nightSky, 0x1c2740, 0.45), dayHorizon, tod.daylightFactor);
  if (tod.sunsetFactor > 0.04) {
    horizon = lerpHex(horizon, lighting.sunsetSky, Math.min(1, tod.sunsetFactor * 0.96));
  }

  // Ground hemisphere reflection under horizon
  let ground = lerpHex(0x0c1018, lighting.hemiGroundDay, tod.daylightFactor);
  if (tod.sunsetFactor > 0.1) {
    ground = lerpHex(ground, 0x6b4534, tod.sunsetFactor * 0.45);
  }

  // Overcast rain & atmospheric fog desaturation/veiling
  if (rain > 0.01) {
    zenith = lerpHex(zenith, 0x323d4a, rain * 0.52);
    horizon = lerpHex(horizon, 0x525e6c, rain * 0.52);
  }
  if (fog > 0.01) {
    const mistColor =
      tod.daylightFactor > 0.25
        ? tod.sunsetFactor > 0.4
          ? 0xd49b7a
          : 0xc2cdd6
        : 0x1e293b;
    zenith = lerpHex(zenith, mistColor, fog * 0.42);
    horizon = lerpHex(horizon, mistColor, fog * 0.72);
    ground = lerpHex(ground, mistColor, fog * 0.45);
  }

  const clearSkyFactor = Math.max(0.08, (1 - rain * 0.75) * (1 - fog * 0.68));
  const sunAboveHorizon = tod.sunElevationRad > -0.08 ? 1 : 0;
  const sunDiscOpacity = sunAboveHorizon * Math.min(1, (tod.daylightFactor + tod.sunsetFactor * 0.85)) * clearSkyFactor;
  const sunDiscHex = lerpHex(0xfff4d6, 0xff7b2e, tod.sunsetFactor * 0.9);

  const moonOpacity = Math.max(0, tod.nightLightIntensity - 0.15) * 1.15 * clearSkyFactor;
  const starOpacity = Math.max(0, tod.nightLightIntensity - 0.35) * 1.45 * clearSkyFactor;

  return {
    zenithHex: zenith,
    horizonHex: horizon,
    groundHex: ground,
    sunDiscHex,
    sunDiscOpacity: Math.max(0, Math.min(1, sunDiscOpacity)),
    moonOpacity: Math.max(0, Math.min(1, moonOpacity)),
    starOpacity: Math.max(0, Math.min(1, starOpacity)),
    phaseLabel: getDayPhaseLabel(timeOfDay),
  };
}
