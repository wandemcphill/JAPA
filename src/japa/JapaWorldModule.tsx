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
  Phase3HubTab,
  WeatherMode,
} from './contracts/types';
import { HudOverlay } from './ui/HudOverlay';
import { PauseModal, TravelModal } from './ui/Modals';
import { TitleScreen } from './ui/TitleScreen';
import { JapaEngine } from './world/JapaEngine';
import {
  DEFAULT_VITALS,
  deriveLocomotionModifiers,
  JapaPhase2HostPort,
} from '../lib/japa/phase2';
import {
  BiographyPatch,
  createInitialIdentityState,
  JapaPhase3HostPort,
  toPhase3HudSlice,
} from '../lib/japa/phase3';

export interface JapaWorldModuleProps {
  /**
   * Authoritative TRC host adapter supplied by Grok when mounted inside TRC.
   * Defaults to LocalDevHostAdapter for isolated development preview.
   */
  hostAdapter?: JapaHostAdapter;
  /**
   * Authoritative TRC Phase 2 vitals host port supplied by Grok when mounted inside TRC.
   * Defaults to LocalPredictivePhase2HostPort using `applyDailyLifeActionLocal`.
   */
  phase2HostPort?: JapaPhase2HostPort;
  /**
   * Authoritative TRC Phase 3 identity/education/career host port supplied by Grok.
   * Defaults to LocalPredictivePhase3HostPort using `applyPhase3ActionLocal`.
   */
  phase3HostPort?: JapaPhase3HostPort;
}

export const JapaWorldModule: React.FC<JapaWorldModuleProps> = ({
  hostAdapter,
  phase2HostPort,
  phase3HostPort,
}) => {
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
  const [vitalsOpen, setVitalsOpen] = useState(true);
  const [identityHubTab, setIdentityHubTab] = useState<Phase3HubTab | null>(null);
  const [envPanelOpen, setEnvPanelOpen] = useState(false);
  const [charPanelOpen, setCharPanelOpen] = useState(false);
  const [travelOpen, setTravelOpen] = useState(false);

  const [hud, setHud] = useState<EngineHudSnapshot>(() => {
    const initialMods = deriveLocomotionModifiers(DEFAULT_VITALS);
    const initialIdState = createInitialIdentityState(
      identity.playerCharacterId,
      identity.playerCharacterName,
      defaultCity,
      defaultPreset,
    );
    return {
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
      vitals: {
        vitals: { ...DEFAULT_VITALS },
        vitalRevision: 1,
        fitnessProgress: 20,
        locomotionWalkMul: initialMods.walkMul,
        sprintAllowed: initialMods.sprintAllowed,
        postureState: initialMods.postureState,
        locomotionReason: initialMods.reason,
        activeEffects: [],
        authorityMode: phase2HostPort?.authorityMode ?? 'local_predictive',
      },
      activeDailyLifeMenu: null,
      identity: toPhase3HudSlice(
        initialIdState,
        phase3HostPort?.authorityMode ?? 'local_predictive',
      ),
      identityState: initialIdState,
      toastMessage: null,
      isSoftwareGl: false,
      fpsEstimate: 60,
    };
  });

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
          onOpenIdentityHub: (tab) => {
            setEnvPanelOpen(false);
            setCharPanelOpen(false);
            setIdentityHubTab(tab);
          },
          onWebglError: (msg) => setWebglError(msg),
        },
        paramCity ?? undefined,
        phase2HostPort,
        phase3HostPort,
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
  }, [adapter, phase2HostPort, phase3HostPort]);

  // Global hotkeys for HUD toggles (M mute, H dock, N vitals, J career, L env, C character, T travel, Esc close hub)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hud.screenState !== 'playing') return;
      if (e.code === 'Escape' && identityHubTab) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setIdentityHubTab(null);
        return;
      }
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
      } else if (e.code === 'KeyN') {
        setVitalsOpen((prev) => !prev);
      } else if (e.code === 'KeyJ') {
        setEnvPanelOpen(false);
        setCharPanelOpen(false);
        setIdentityHubTab((prev) => (prev ? null : 'overview'));
      } else if (e.code === 'KeyL') {
        setCharPanelOpen(false);
        setIdentityHubTab(null);
        setEnvPanelOpen((prev) => !prev);
      } else if (e.code === 'KeyC') {
        setEnvPanelOpen(false);
        setIdentityHubTab(null);
        setCharPanelOpen((prev) => !prev);
      } else if (e.code === 'KeyT') {
        setTravelOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [hud.screenState, identityHubTab]);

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

  const handleSofaRest = useCallback(() => {
    engineRef.current?.triggerSofaRest();
  }, []);

  const handleSelectDailyFood = useCallback((itemId: string) => {
    engineRef.current?.selectDailyLifeFood(itemId);
  }, []);

  const handleSelectDailyGym = useCallback((activityId: string) => {
    engineRef.current?.selectDailyLifeGym(activityId);
  }, []);

  const handleCloseDailyMenu = useCallback(() => {
    engineRef.current?.closeDailyLifeMenu();
  }, []);

  const handleQuickFitness = useCallback(() => {
    setIdentityHubTab(null);
    engineRef.current?.quickGoToFitnessStation();
  }, []);

  const handleQuickCampus = useCallback(() => {
    engineRef.current?.quickGoToCampusKiosk();
  }, []);

  const handleOpenIdentityHub = useCallback((tab: Phase3HubTab) => {
    setEnvPanelOpen(false);
    setCharPanelOpen(false);
    setIdentityHubTab(tab);
  }, []);

  const handleCloseIdentityHub = useCallback(() => {
    setIdentityHubTab(null);
  }, []);

  const handleUpdateBiography = useCallback((patch: BiographyPatch) => {
    return engineRef.current?.updateBiography(patch) ?? Promise.resolve(null);
  }, []);

  const handleEnrollCourse = useCallback((courseId: string) => {
    return engineRef.current?.enrollCourse(courseId) ?? Promise.resolve(null);
  }, []);

  const handleStudySession = useCallback(() => {
    return engineRef.current?.runStudySession() ?? Promise.resolve(null);
  }, []);

  const handleSitExam = useCallback((examId: string) => {
    return engineRef.current?.sitExam(examId) ?? Promise.resolve(null);
  }, []);

  const handleApplyJob = useCallback((jobId: string) => {
    return engineRef.current?.applyJob(jobId) ?? Promise.resolve(null);
  }, []);

  const handleAcceptJob = useCallback((jobId: string) => {
    return engineRef.current?.acceptJob(jobId) ?? Promise.resolve(null);
  }, []);

  const handleResignJob = useCallback(() => {
    return engineRef.current?.resignJob() ?? Promise.resolve(null);
  }, []);

  const handleWorkShift = useCallback(() => {
    return engineRef.current?.runWorkShift() ?? Promise.resolve(null);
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
      data-vital-revision={hud.vitals.vitalRevision}
      data-locomotion-mul={hud.vitals.locomotionWalkMul}
      data-sprint-allowed={hud.vitals.sprintAllowed ? 'true' : 'false'}
      data-vital-hunger={Math.round(hud.vitals.vitals.hunger)}
      data-vital-hydration={Math.round(hud.vitals.vitals.hydration)}
      data-vital-energy={Math.round(hud.vitals.vitals.energy)}
      data-vital-hygiene={Math.round(hud.vitals.vitals.hygiene)}
      data-vital-fitness={Math.round(hud.vitals.vitals.fitness)}
      data-vital-health={Math.round(hud.vitals.vitals.health)}
      data-identity-revision={hud.identity.identityRevision}
      data-education-stage={hud.identity.educationStage}
      data-course-progress={hud.identity.courseProgress}
      data-credentials-count={hud.identity.earnedCredentialCount}
      data-employment-status={hud.identity.employmentStatus}
      data-career-standing={hud.identity.careerStanding}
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
          vitalsOpen={vitalsOpen}
          identityHubTab={identityHubTab}
          envPanelOpen={envPanelOpen}
          charPanelOpen={charPanelOpen}
          onToggleDock={() => setDockExpanded((p) => !p)}
          onToggleVitals={() => setVitalsOpen((p) => !p)}
          onOpenIdentityHub={handleOpenIdentityHub}
          onCloseIdentityHub={handleCloseIdentityHub}
          onUpdateBiography={handleUpdateBiography}
          onEnrollCourse={handleEnrollCourse}
          onStudySession={handleStudySession}
          onSitExam={handleSitExam}
          onApplyJob={handleApplyJob}
          onAcceptJob={handleAcceptJob}
          onResignJob={handleResignJob}
          onWorkShift={handleWorkShift}
          onQuickCampus={handleQuickCampus}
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
          onSofaRest={handleSofaRest}
          onSelectDailyFood={handleSelectDailyFood}
          onSelectDailyGym={handleSelectDailyGym}
          onCloseDailyMenu={handleCloseDailyMenu}
          onQuickFitness={handleQuickFitness}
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
