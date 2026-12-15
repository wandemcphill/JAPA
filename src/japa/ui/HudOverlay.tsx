import React from 'react';
import {
  Activity,
  Building2,
  Car,
  ChevronDown,
  ChevronUp,
  CloudFog,
  CloudRain,
  Dumbbell,
  Eye,
  Globe,
  Pause,
  SlidersHorizontal,
  Sun,
  UserRound,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getCityById } from '../contracts/cityCatalogue';
import {
  AraCarryPropId,
  AraEmoteId,
  AraExpressionId,
  EngineHudSnapshot,
  EnvironmentPresetId,
  InteriorType,
  VehicleSpawnConfig,
  WeatherMode,
} from '../contracts/types';
import { computeTimeOfDayState } from '../sim/interactionSystem';
import { CharacterPanel } from './CharacterPanel';
import { DailyLifeMenuModal } from './DailyLifeMenuModal';
import { EnvironmentPanel } from './EnvironmentPanel';
import { VitalsHud } from './VitalsHud';

function getShortVehicleLabel(v: VehicleSpawnConfig): string {
  const n = v.displayName.toLowerCase();
  if (n.includes('danfo')) return 'Danfo';
  if (n.includes('keke')) return 'Keke';
  if (n.includes('black cab')) return 'Black Cab';
  if (n.includes('red bus') || n.includes('route 38')) return 'Red Bus';
  if (n.includes('courier')) return 'Courier Bike';
  if (n.includes('muscle')) return 'Muscle';
  if (n.includes('cruiser') || v.profileId === 'dispatch_motorcycle') return 'Bike';
  if (v.profileId === 'urban_suv') return 'SUV';
  if (v.profileId === 'transit_bus') return 'Bus';
  return 'Sedan';
}

interface HudOverlayProps {
  hud: EngineHudSnapshot;
  muted: boolean;
  dockExpanded: boolean;
  vitalsOpen: boolean;
  envPanelOpen: boolean;
  charPanelOpen: boolean;
  onToggleDock: () => void;
  onToggleVitals: () => void;
  onToggleEnvPanel: () => void;
  onToggleCharPanel: () => void;
  onSelectCharacter: (presetOrUrl: string) => void;
  onSelectCarryProp: (carryProp: AraCarryPropId) => void;
  onSelectExpression: (expression: AraExpressionId) => void;
  onTriggerEmote: (emote: AraEmoteId) => void;
  onToggleMute: () => void;
  onCycleCamera: () => void;
  onOpenTravel: () => void;
  onPause: () => void;
  onPrimaryInteract: () => void;
  onSofaRest: () => void;
  onSelectDailyFood: (itemId: string) => void;
  onSelectDailyGym: (activityId: string) => void;
  onCloseDailyMenu: () => void;
  onQuickFitness: () => void;
  onSelectPreset: (presetId: EnvironmentPresetId) => void;
  onSetTimeOfDay: (hours: number) => void;
  onSetWeather: (weather: WeatherMode) => void;
  onToggleFog: () => void;
  onQuickDrive: (vehicleIndex?: number) => void;
  onQuickInterior: (type: InteriorType) => void;
  onExitInterior: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  hud,
  muted,
  dockExpanded,
  vitalsOpen,
  envPanelOpen,
  charPanelOpen,
  onToggleDock,
  onToggleVitals,
  onToggleEnvPanel,
  onToggleCharPanel,
  onSelectCharacter,
  onSelectCarryProp,
  onSelectExpression,
  onTriggerEmote,
  onToggleMute,
  onCycleCamera,
  onOpenTravel,
  onPause,
  onPrimaryInteract,
  onSofaRest,
  onSelectDailyFood,
  onSelectDailyGym,
  onCloseDailyMenu,
  onQuickFitness,
  onSelectPreset,
  onSetTimeOfDay,
  onSetWeather,
  onToggleFog,
  onQuickDrive,
  onQuickInterior,
  onExitInterior,
}) => {
  const tod = computeTimeOfDayState(hud.timeOfDay);
  const cityVehicles = getCityById(hud.cityId)?.vehicles ?? [];

  const interactPromptText = hud.activeVehicleName
    ? `Exit ${hud.activeVehicleName}`
    : hud.pose === 'sit'
      ? 'Stand Up'
      : hud.pose === 'sleep'
        ? 'Wake Up'
        : hud.nearbyInteractable
          ? `${hud.nearbyInteractable.actionVerb} · ${hud.nearbyInteractable.label}`
          : null;

  const atmosphereSummary = hud.activeInteriorName
    ? hud.activeInteriorName
    : [hud.weather === 'rain' ? 'Rain' : 'Clear', hud.fogEnabled ? 'Fog' : null]
        .filter(Boolean)
        .join(' · ');

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-5">
      {/* Top Perimeter Row: Location Cluster (Left) + Utility Icons (Right) */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left Location & Live Vitals Column */}
        <div className="flex flex-col items-start gap-2">
          <div
            className="px-3.5 py-2.5 rounded-md border border-white/12 pointer-events-auto"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.84)' }}
          >
            <div className="flex items-baseline gap-2.5">
              <span className="font-display font-semibold text-base tracking-tight text-[#f5f2eb] whitespace-nowrap">
                {hud.cityName}
              </span>
              <span className="text-xs text-[#b8b3a6] whitespace-nowrap">{hud.districtName}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-[#c7c2b5] font-mono-num">
              <span>{tod.formattedClock}</span>
              <span aria-hidden="true">·</span>
              <span>{atmosphereSummary}</span>
              {hud.activeVehicleName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#e8ae54] font-semibold">
                    {hud.speedKmh} km/h [{hud.gearLabel}]
                  </span>
                </>
              )}
            </div>
          </div>

          {vitalsOpen && <VitalsHud vitalsSlice={hud.vitals} />}
        </div>

        {/* Top-Right Compact Utility Buttons */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            aria-expanded={vitalsOpen}
            aria-label="Toggle daily vitals HUD"
            title="Daily Vitals (N)"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleVitals();
            }}
            className={`h-9 px-3 rounded-md border flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
              vitalsOpen
                ? 'border-[#d99b43] text-[#f7f4ec]'
                : 'border-white/12 text-[#ebe7de] hover:border-[#d99b43] hover:text-white'
            }`}
            style={{ backgroundColor: vitalsOpen ? 'rgba(34, 28, 20, 0.92)' : 'rgba(13, 16, 22, 0.84)' }}
          >
            <Activity className="w-3.5 h-3.5 text-[#d99b43]" />
            <span className="hidden sm:inline">Vitals</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-expanded={charPanelOpen}
            aria-label="Open character selector"
            title="Ara 3D Character (C)"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleCharPanel();
            }}
            className={`h-9 px-3 rounded-md border flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
              charPanelOpen
                ? 'border-[#d99b43] text-[#f7f4ec]'
                : 'border-white/12 text-[#ebe7de] hover:border-[#d99b43] hover:text-white'
            }`}
            style={{ backgroundColor: charPanelOpen ? 'rgba(34, 28, 20, 0.92)' : 'rgba(13, 16, 22, 0.84)' }}
          >
            <UserRound className="w-3.5 h-3.5 text-[#d99b43]" />
            <span className="hidden sm:inline">Character</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-expanded={envPanelOpen}
            aria-label="Open environmental controls"
            title="Environment Controls (L)"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleEnvPanel();
            }}
            className={`h-9 px-3 rounded-md border flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
              envPanelOpen
                ? 'border-[#d99b43] text-[#f7f4ec]'
                : 'border-white/12 text-[#ebe7de] hover:border-[#d99b43] hover:text-white'
            }`}
            style={{ backgroundColor: envPanelOpen ? 'rgba(34, 28, 20, 0.92)' : 'rgba(13, 16, 22, 0.84)' }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#d99b43]" />
            <span className="hidden sm:inline">Environment</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Travel to another city"
            title="City Travel (T)"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenTravel();
            }}
            className="h-9 px-3 rounded-md border border-white/12 text-[#ebe7de] hover:border-[#d99b43] hover:text-white flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.84)' }}
          >
            <Globe className="w-3.5 h-3.5 text-[#d99b43]" />
            <span className="hidden sm:inline">Cities</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Cycle camera angle"
            title="Camera View (V)"
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleCamera();
            }}
            className="w-9 h-9 rounded-md border border-white/12 text-[#ebe7de] hover:border-white/35 flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.84)' }}
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title="Toggle Audio (M)"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-9 h-9 rounded-md border border-white/12 text-[#ebe7de] hover:border-white/35 flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.84)' }}
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#c26a5a]" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause simulation"
            title="Pause (Esc)"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-9 h-9 rounded-md border border-white/12 text-[#ebe7de] hover:border-white/35 flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.84)' }}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Center Stack: Toast + Contextual [E] Prompt + Environment Panel + Collapsible Control Dock */}
      <div className="flex flex-col items-center gap-2">
        {hud.toastMessage && (
          <div
            role="status"
            className="px-4 py-2 rounded-md border border-[#d99b43]/40 text-xs sm:text-sm text-[#f4efe4] max-w-lg text-center"
            style={{ backgroundColor: 'rgba(15, 18, 25, 0.9)' }}
          >
            {hud.toastMessage}
          </div>
        )}

        {hud.activeDailyLifeMenu && (
          <DailyLifeMenuModal
            menu={hud.activeDailyLifeMenu}
            cityId={hud.cityId}
            vitals={hud.vitals.vitals}
            onSelectFood={onSelectDailyFood}
            onSelectGym={onSelectDailyGym}
            onClose={onCloseDailyMenu}
          />
        )}

        {!hud.activeDailyLifeMenu && interactPromptText && (
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPrimaryInteract();
              }}
              className="px-4 py-2 rounded-md border border-[#d99b43] text-sm font-medium text-[#f7f4ec] hover:bg-[#2a2216] flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: 'rgba(18, 19, 24, 0.92)' }}
            >
              <span className="font-mono-num text-xs font-bold px-1.5 py-0.5 rounded bg-[#d99b43] text-[#111317]">
                E
              </span>
              <span>{interactPromptText}</span>
            </button>

            {hud.pose === 'sit' && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSofaRest();
                }}
                className="px-3.5 py-2 rounded-md border border-white/20 text-xs sm:text-sm font-medium text-[#f2eee5] hover:border-[#d99b43] hover:bg-[#2a2216] cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'rgba(18, 19, 24, 0.92)' }}
              >
                Rest (+Energy)
              </button>
            )}
          </div>
        )}

        {charPanelOpen && (
          <CharacterPanel
            activePreset={hud.playerAvatarPreset}
            activeAvatarName={hud.playerAvatarName}
            avatarSource={hud.playerAvatarSource}
            activeCarryProp={hud.playerCarryProp}
            activeExpression={hud.playerExpression}
            activePose={hud.pose}
            araLoadedCount={hud.araLoadedCount}
            araTotalCount={hud.araTotalCount}
            araVehiclesLoaded={hud.araVehiclesLoaded}
            araVehiclesTotal={hud.araVehiclesTotal}
            onSelectCharacter={onSelectCharacter}
            onSelectCarryProp={onSelectCarryProp}
            onSelectExpression={onSelectExpression}
            onTriggerEmote={onTriggerEmote}
            onClose={onToggleCharPanel}
          />
        )}

        {envPanelOpen && (
          <EnvironmentPanel
            timeOfDay={hud.timeOfDay}
            weather={hud.weather}
            fogEnabled={hud.fogEnabled}
            isIndoors={Boolean(hud.activeInteriorName)}
            onSelectPreset={onSelectPreset}
            onSetTimeOfDay={onSetTimeOfDay}
            onToggleRain={() => onSetWeather(hud.weather === 'clear' ? 'rain' : 'clear')}
            onToggleFog={onToggleFog}
            onClose={onToggleEnvPanel}
          />
        )}

        {/* Collapsible Bottom Control Dock (Cinema / Zen toggle) */}
        <div className="pointer-events-auto flex flex-col items-center">
          <button
            type="button"
            tabIndex={-1}
            aria-expanded={dockExpanded}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleDock();
            }}
            className="px-3 py-1 rounded-t-md border border-b-0 border-white/12 text-[11px] text-[#c7c2b6] hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'rgba(13, 16, 22, 0.86)' }}
          >
            {dockExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockExpanded ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockExpanded && (
            <div
              className="px-3 py-2 rounded-md border border-white/12 flex flex-wrap items-center justify-center gap-2 max-w-[94vw]"
              style={{ backgroundColor: 'rgba(13, 16, 22, 0.9)' }}
            >
              {/* Quick Lighting Presets */}
              <div className="flex items-center gap-1 pr-2 border-r border-white/12">
                <Sun className="w-3.5 h-3.5 text-[#d99b43] mr-1 shrink-0" />
                {(
                  [
                    { id: 'golden_hour', label: 'Golden Hour', h: 18.25 },
                    { id: 'midnight', label: 'Midnight', h: 0.0 },
                    { id: 'midday', label: 'Midday', h: 12.5 },
                  ] as const
                ).map((preset) => {
                  const diff = Math.abs(hud.timeOfDay - preset.h);
                  const active = Math.min(diff, 24 - diff) < 0.75;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSelectPreset(preset.id);
                      }}
                      className={`px-2 py-1 text-xs rounded transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#d99b43] text-[#111317] font-semibold'
                          : 'text-[#cfc9bc] hover:text-white hover:bg-white/8'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Rain & Fog Quick Toggles */}
              <div className="flex items-center gap-1 pr-2 border-r border-white/12">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-pressed={hud.weather === 'rain'}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSetWeather(hud.weather === 'clear' ? 'rain' : 'clear');
                  }}
                  className={`px-2 py-1 text-xs rounded flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    hud.weather === 'rain'
                      ? 'bg-[#2c4e6e] text-white font-medium'
                      : 'text-[#cfc9bc] hover:text-white hover:bg-white/8'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>Rain</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-pressed={hud.fogEnabled}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleFog();
                  }}
                  className={`px-2 py-1 text-xs rounded flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    hud.fogEnabled
                      ? 'bg-[#3b4656] text-white font-medium'
                      : 'text-[#cfc9bc] hover:text-white hover:bg-white/8'
                  }`}
                >
                  <CloudFog className="w-3.5 h-3.5" />
                  <span>Fog</span>
                </button>
              </div>

              {/* Direct Vehicle & Interior Inspection Shortcuts */}
              <div className="flex items-center gap-1">
                {hud.activeVehicleName ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onPrimaryInteract();
                    }}
                    className="px-2.5 py-1 text-xs rounded bg-[#d99b43] text-[#111317] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>Exit Vehicle</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1 pr-2 border-r border-white/12">
                    <Car className="w-3.5 h-3.5 text-[#d99b43] mr-0.5 shrink-0" />
                    {cityVehicles.map((veh, idx) => (
                      <button
                        key={veh.vehicleId}
                        type="button"
                        tabIndex={-1}
                        title={`Drive ${veh.displayName}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onQuickDrive(idx);
                        }}
                        className="px-2 py-1 text-xs rounded text-[#cfc9bc] hover:text-white hover:bg-white/8 cursor-pointer whitespace-nowrap"
                      >
                        {getShortVehicleLabel(veh)}
                      </button>
                    ))}
                  </div>
                )}

                {hud.activeInteriorName ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onExitInterior();
                    }}
                    className="px-2.5 py-1 text-xs rounded bg-[#d99b43] text-[#111317] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Exit to Street</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onQuickInterior('residence');
                      }}
                      className="px-2 py-1 text-xs rounded text-[#cfc9bc] hover:text-white hover:bg-white/8 cursor-pointer whitespace-nowrap"
                    >
                      Residence
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onQuickInterior('cafe_shop');
                      }}
                      className="px-2 py-1 text-xs rounded text-[#cfc9bc] hover:text-white hover:bg-white/8 cursor-pointer whitespace-nowrap"
                    >
                      Café
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onQuickInterior('office');
                      }}
                      className="px-2 py-1 text-xs rounded text-[#cfc9bc] hover:text-white hover:bg-white/8 cursor-pointer whitespace-nowrap"
                    >
                      Office
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      title="Visit district outdoor fitness & park workout station"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onQuickFitness();
                      }}
                      className="px-2 py-1 text-xs rounded text-[#e5be78] hover:text-white hover:bg-white/8 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Dumbbell className="w-3.5 h-3.5" />
                      <span>Fitness</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

