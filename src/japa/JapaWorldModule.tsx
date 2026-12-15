import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_PLAYER_ARA_PRESET, getAvailableCities } from './contracts/cityCatalogue';
import { LocalDevHostAdapter } from './contracts/localHostAdapter';
import {
  AraCarryPropId,
  AraEmoteId,
  AraExpressionId,
  CityId,
  EngineHudSnapshot,
  EnvironmentPresetId,
  InteriorType,
  JapaHostAdapter,
  WeatherMode,
} from './contracts/types';
import { HudOverlay } from './ui/HudOverlay';
import { PauseModal, TravelModal } from './ui/Modals';
import { TitleScreen } from './ui/TitleScreen';
import { JapaEngine } from './world/JapaEngine';

export interface JapaWorldModuleProps {
  /**
   * Authoritative TRC host adapter supplied by Grok when mounted inside TRC.
   * Defaults to LocalDevHostAdapter for isolated development preview.
   */
  hostAdapter?: JapaHostAdapter;
}

export const JapaWorldModule: React.FC<JapaWorldModuleProps> = ({ hostAdapter }) => {
  const adapter = useMemo(() => hostAdapter ?? new LocalDevHostAdapter(), [hostAdapter]);
  const identity = useMemo(() => adapter.getAuthenticatedIdentity(), [adapter]);
  const initialSave = useMemo(() => adapter.loadPlayerState(), [adapter]);
  const defaultCity = initialSave?.cityId ?? getAvailableCities()[0].cityId;
  const defaultPreset = initialSave?.playerCharacterPreset ?? DEFAULT_PLAYER_ARA_PRESET;
  const defaultCarryProp: AraCarryPropId = initialSave?.playerCarryProp ?? 'default';
  const defaultExpression: AraExpressionId = initialSave?.playerExpression ?? 'neutral';

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<JapaEngine | null>(null);

  const [webglError, setWebglError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [envPanelOpen, setEnvPanelOpen] = useState(false);
  const [charPanelOpen, setCharPanelOpen] = useState(false);
  const [travelOpen, setTravelOpen] = useState(false);

  const [hud, setHud] = useState<EngineHudSnapshot>(() => ({
    screenState: 'title',
    cityId: defaultCity,
    cityName: defaultCity === 'london' ? 'London' : defaultCity === 'atlanta' ? 'Atlanta' : 'Lagos',
    districtName: '',
    activeInteriorName: null,
    activeInteriorType: null,
    activeVehicleName: null,
    speedKmh: 0,
    gearLabel: 'FOOT',
    pose: 'idle',
    timeOfDay: 16.2,
    weather: 'clear',
    fogEnabled: false,
    cameraMode: 'third_person',
    nearbyInteractable: null,
    playerPos: { x: -7.5, y: 0, z: 16 },
    playerAvatarName: defaultPreset,
    playerAvatarPreset: defaultPreset,
    playerAvatarSource: 'loading_ara3d',
    playerCarryProp: defaultCarryProp,
    playerExpression: defaultExpression,
    araLoadedCount: 0,
    araTotalCount: 5,
    araVehiclesLoaded: 0,
    araVehiclesTotal: 3,
    worldModelsLoaded: 0,
    worldModelsTotal: 0,
    activePedestrianCount: 0,
    toastMessage: null,
    isSoftwareGl: false,
    fpsEstimate: 60,
  }));

  // Mount Three.js engine once in isolated ref container so React UI re-renders never reset WebGL
  useEffect(() => {
    const el = canvasMountRef.current;
    if (!el) return;

    const params = new URLSearchParams(window.location.search);
    const paramCity = params.get('city') as CityId | null;
    const autoStart = params.get('autostart') === '1';

    let engine: JapaEngine | null = null;
    try {
      engine = new JapaEngine(
        el,
        adapter,
        {
          onHudUpdate: (snap) => setHud(snap),
          onWebglError: (msg) => setWebglError(msg),
        },
        paramCity ?? undefined,
      );
      engineRef.current = engine;
      if (autoStart) {
        engine.startGame();
      }
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.');
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
  }, [adapter]);

  // Global hotkeys for HUD toggles (M mute, H dock, L env, C character, T travel)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hud.screenState !== 'playing') return;
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'KeyM') {
        setMuted((prev) => {
          const next = !prev;
          engineRef.current?.setMuted(next);
          return next;
        });
      } else if (e.code === 'KeyH') {
        setDockExpanded((prev) => !prev);
      } else if (e.code === 'KeyL') {
        setCharPanelOpen(false);
        setEnvPanelOpen((prev) => !prev);
      } else if (e.code === 'KeyC') {
        setEnvPanelOpen(false);
        setCharPanelOpen((prev) => !prev);
      } else if (e.code === 'KeyT') {
        setTravelOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.screenState]);

  const handleSelectTitleCity = useCallback((cityId: CityId) => {
    engineRef.current?.loadCity(cityId, null);
  }, []);

  const handleStart = useCallback(() => {
    setTravelOpen(false);
    engineRef.current?.startGame();
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleCycleCamera = useCallback(() => {
    engineRef.current?.cycleCameraMode();
  }, []);

  const handlePause = useCallback(() => {
    setTravelOpen(false);
    engineRef.current?.setScreenState('paused');
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.setScreenState('playing');
  }, []);

  const handleTravelCity = useCallback((cityId: CityId) => {
    const ok = engineRef.current?.travelToCity(cityId);
    if (ok) {
      setTravelOpen(false);
      engineRef.current?.setScreenState('playing');
    }
  }, []);

  const handleSelectPreset = useCallback((presetId: EnvironmentPresetId) => {
    engineRef.current?.applyEnvironmentPreset(presetId);
  }, []);

  const handleSetTimeOfDay = useCallback((h: number) => {
    engineRef.current?.setTimeOfDay(h);
  }, []);

  const handleSetWeather = useCallback((w: WeatherMode) => {
    engineRef.current?.setWeather(w);
  }, []);

  const handleToggleFog = useCallback(() => {
    engineRef.current?.setFogEnabled(!hud.fogEnabled);
  }, [hud.fogEnabled]);

  const handleQuickDrive = useCallback((vehicleIndex = 0) => {
    engineRef.current?.quickEnterVehicle(vehicleIndex);
  }, []);

  const handleQuickInterior = useCallback((t: InteriorType) => {
    engineRef.current?.quickEnterBuilding(t);
  }, []);

  const handleExitInterior = useCallback(() => {
    engineRef.current?.exitActiveBuilding();
  }, []);

  const handlePrimaryInteract = useCallback(() => {
    engineRef.current?.triggerPrimaryInteraction();
  }, []);

  const handleSelectCharacter = useCallback((presetOrUrl: string) => {
    void engineRef.current?.setPlayerCharacter(presetOrUrl, true);
  }, []);

  const handleSelectCarryProp = useCallback((carryProp: AraCarryPropId) => {
    engineRef.current?.setPlayerCarryProp(carryProp);
  }, []);

  const handleSelectExpression = useCallback((expression: AraExpressionId) => {
    engineRef.current?.setPlayerExpression(expression);
  }, []);

  const handleTriggerEmote = useCallback((emote: AraEmoteId) => {
    engineRef.current?.triggerPlayerEmote(emote);
  }, []);

  const handleToggleEnvPanel = useCallback(() => {
    setCharPanelOpen(false);
    setEnvPanelOpen((p) => !p);
  }, []);

  const handleToggleCharPanel = useCallback(() => {
    setEnvPanelOpen(false);
    setCharPanelOpen((p) => !p);
  }, []);

  return (
    <main
      className="relative w-full h-full overflow-hidden bg-[#0e1116]"
      data-testid="japa-world-module"
      data-city={hud.cityId}
      data-interior={hud.activeInteriorType ?? 'outdoors'}
      data-vehicle={hud.activeVehicleName ? 'driving' : 'foot'}
      data-avatar-source={hud.playerAvatarSource}
      data-avatar-name={hud.playerAvatarName}
      data-ara-loaded={`${hud.araLoadedCount}/${hud.araTotalCount}`}
      data-ara-vehicles={`${hud.araVehiclesLoaded}/${hud.araVehiclesTotal}`}
      data-world-models={`${hud.worldModelsLoaded}/${hud.worldModelsTotal}`}
      data-pedestrians={hud.activePedestrianCount}
      data-pose={hud.pose}
      data-expression={hud.playerExpression}
    >
      {/* Isolated full-bleed 3D WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        data-testid="japa-webgl-canvas-mount"
        className="w-full h-full"
      />

      {webglError && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-[#0e1116]">
          <div className="max-w-md p-6 rounded-lg border border-white/15 bg-[#151a23]">
            <h1 className="font-display text-xl font-bold mb-2">3D Viewport Unavailable</h1>
            <p className="text-sm text-[#c7c2b6]">{webglError}</p>
          </div>
        </div>
      )}

      {hud.screenState === 'title' && !webglError && (
        <TitleScreen
          selectedCityId={hud.cityId}
          playerName={identity.playerCharacterName}
          trcDisplayName={identity.trcDisplayName}
          hasSavedState={Boolean(initialSave)}
          onSelectCity={handleSelectTitleCity}
          onStart={handleStart}
        />
      )}

      {hud.screenState === 'playing' && !webglError && (
        <HudOverlay
          hud={hud}
          muted={muted}
          dockExpanded={dockExpanded}
          envPanelOpen={envPanelOpen}
          charPanelOpen={charPanelOpen}
          onToggleDock={() => setDockExpanded((p) => !p)}
          onToggleEnvPanel={handleToggleEnvPanel}
          onToggleCharPanel={handleToggleCharPanel}
          onSelectCharacter={handleSelectCharacter}
          onSelectCarryProp={handleSelectCarryProp}
          onSelectExpression={handleSelectExpression}
          onTriggerEmote={handleTriggerEmote}
          onToggleMute={handleToggleMute}
          onCycleCamera={handleCycleCamera}
          onOpenTravel={() => setTravelOpen(true)}
          onPause={handlePause}
          onPrimaryInteract={handlePrimaryInteract}
          onSelectPreset={handleSelectPreset}
          onSetTimeOfDay={handleSetTimeOfDay}
          onSetWeather={handleSetWeather}
          onToggleFog={handleToggleFog}
          onQuickDrive={handleQuickDrive}
          onQuickInterior={handleQuickInterior}
          onExitInterior={handleExitInterior}
        />
      )}

      {hud.screenState === 'paused' && !travelOpen && (
        <PauseModal
          cityName={hud.cityName}
          districtName={hud.districtName}
          playerName={identity.playerCharacterName}
          recentEvents={adapter.getRecentEvents()}
          onResume={handleResume}
          onSave={() => engineRef.current?.saveCurrentState()}
          onOpenTravel={() => setTravelOpen(true)}
          onResetPosition={() => {
            engineRef.current?.resetPosition();
            engineRef.current?.setScreenState('playing');
          }}
          onReturnToTitle={() => {
            engineRef.current?.saveCurrentState();
            engineRef.current?.setScreenState('title');
          }}
        />
      )}

      {travelOpen && (
        <TravelModal
          currentCityId={hud.cityId}
          onSelectCity={handleTravelCity}
          onClose={() => setTravelOpen(false)}
        />
      )}
    </main>
  );
};
