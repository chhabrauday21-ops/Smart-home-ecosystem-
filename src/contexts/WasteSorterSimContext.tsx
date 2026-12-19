import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { WasteSorterSubsystemId } from '../config/stlModels';
import {
  SampleObjectShape,
  SimulatorEvent,
  StlLoadStatus,
  StlMotionTelemetry,
} from '../components/stage/WasteSorterStlCanvas';

export type MachineSimStatus = 'Idle' | 'Running' | 'Paused' | 'Completed' | 'Stopped';

export interface WasteSorterSimSnapshot {
  telemetry: StlMotionTelemetry;
  events: SimulatorEvent[];
  loadStatus: StlLoadStatus;
  visibleSubsystems: Record<WasteSorterSubsystemId, boolean>;
  gearTrainEnabled: boolean;
  shaftCarouselEnabled: boolean;
  trapdoorEnabled: boolean;
  selectedBinIndex: number;
  sampleShape: SampleObjectShape;
  indexStepDeg: number;
  trapdoorLimitDeg: number;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  hiddenFiles: string[];
  fallbackActive: boolean;
  sceneConnected: boolean;
}

export interface WasteSorterSimActions {
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  stopSimulation: () => void;
  resetSimulation: () => void;
  openTrapdoorManual: () => void;
  closeTrapdoorManual: () => void;
  rotateCarouselToBin: (binIndex: number) => void;
  stepCarouselForward: () => void;
  stepCarouselBackward: () => void;
  toggleGearAnimation: () => void;
  toggleSubsystemVisibility: (id: WasteSorterSubsystemId) => void;
  showAllSubsystems: () => void;
  selectDestinationBin: (binIndex: number) => void;
  selectSampleShape: (shape: SampleObjectShape) => void;
  clearEvents: () => void;
  jumpToViewer: () => void;
  focusPartFile: (file: string, partId?: string) => void;
  isolatePartFile: (file: string, partId?: string) => void;
  toggleFileVisibility: (file: string) => void;
  returnToCompleteAssembly: () => void;
}

interface WasteSorterSimControlsValue {
  actions: WasteSorterSimActions;
  publishSnapshot: (next: WasteSorterSimSnapshot) => void;
  registerActions: (impl: WasteSorterSimActions | null) => void;
}

interface WasteSorterSimContextValue extends WasteSorterSimControlsValue {
  snapshot: WasteSorterSimSnapshot | null;
}

const NOOP = () => {};

const DEFAULT_ACTIONS: WasteSorterSimActions = {
  startSimulation: NOOP,
  pauseSimulation: NOOP,
  resumeSimulation: NOOP,
  stopSimulation: NOOP,
  resetSimulation: NOOP,
  openTrapdoorManual: NOOP,
  closeTrapdoorManual: NOOP,
  rotateCarouselToBin: NOOP,
  stepCarouselForward: NOOP,
  stepCarouselBackward: NOOP,
  toggleGearAnimation: NOOP,
  toggleSubsystemVisibility: NOOP,
  showAllSubsystems: NOOP,
  selectDestinationBin: NOOP,
  selectSampleShape: NOOP,
  clearEvents: NOOP,
  jumpToViewer: () => {
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  focusPartFile: NOOP,
  isolatePartFile: NOOP,
  toggleFileVisibility: NOOP,
  returnToCompleteAssembly: NOOP,
};

const WasteSorterSimStateContext = createContext<WasteSorterSimSnapshot | null>(null);
const WasteSorterSimControlsContext = createContext<WasteSorterSimControlsValue | null>(null);

export const WasteSorterSimProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<WasteSorterSimSnapshot | null>(null);
  const actionsRef = useRef<WasteSorterSimActions>(DEFAULT_ACTIONS);

  const registerActions = useCallback((impl: WasteSorterSimActions | null) => {
    actionsRef.current = impl ?? DEFAULT_ACTIONS;
  }, []);

  const stableActions = useMemo<WasteSorterSimActions>(
    () => ({
      startSimulation: () => actionsRef.current.startSimulation(),
      pauseSimulation: () => actionsRef.current.pauseSimulation(),
      resumeSimulation: () => actionsRef.current.resumeSimulation(),
      stopSimulation: () => actionsRef.current.stopSimulation(),
      resetSimulation: () => actionsRef.current.resetSimulation(),
      openTrapdoorManual: () => actionsRef.current.openTrapdoorManual(),
      closeTrapdoorManual: () => actionsRef.current.closeTrapdoorManual(),
      rotateCarouselToBin: (idx) => actionsRef.current.rotateCarouselToBin(idx),
      stepCarouselForward: () => actionsRef.current.stepCarouselForward(),
      stepCarouselBackward: () => actionsRef.current.stepCarouselBackward(),
      toggleGearAnimation: () => actionsRef.current.toggleGearAnimation(),
      toggleSubsystemVisibility: (id) => actionsRef.current.toggleSubsystemVisibility(id),
      showAllSubsystems: () => actionsRef.current.showAllSubsystems(),
      selectDestinationBin: (idx) => actionsRef.current.selectDestinationBin(idx),
      selectSampleShape: (shape) => actionsRef.current.selectSampleShape(shape),
      clearEvents: () => actionsRef.current.clearEvents(),
      jumpToViewer: () => actionsRef.current.jumpToViewer(),
      focusPartFile: (file, partId) => actionsRef.current.focusPartFile(file, partId),
      isolatePartFile: (file, partId) => actionsRef.current.isolatePartFile(file, partId),
      toggleFileVisibility: (file) => actionsRef.current.toggleFileVisibility(file),
      returnToCompleteAssembly: () => actionsRef.current.returnToCompleteAssembly(),
    }),
    [],
  );

  // Controls value is memoized with stable-only deps so producers never trigger infinite loops.
  const controlsValue = useMemo<WasteSorterSimControlsValue>(
    () => ({
      actions: stableActions,
      publishSnapshot: setSnapshot,
      registerActions,
    }),
    [registerActions, stableActions],
  );

  return (
    <WasteSorterSimControlsContext.Provider value={controlsValue}>
      <WasteSorterSimStateContext.Provider value={snapshot}>
        {children}
      </WasteSorterSimStateContext.Provider>
    </WasteSorterSimControlsContext.Provider>
  );
};

export function useWasteSorterSimControls(): WasteSorterSimControlsValue | null {
  return useContext(WasteSorterSimControlsContext);
}

export function useWasteSorterSim(): WasteSorterSimContextValue | null {
  const controls = useContext(WasteSorterSimControlsContext);
  const snapshot = useContext(WasteSorterSimStateContext);
  if (!controls) return null;
  return { ...controls, snapshot };
}

export function deriveMachineStatus(
  stage: StlMotionTelemetry['cycleStage'] | undefined,
): MachineSimStatus {
  switch (stage) {
    case 'waste_input':
    case 'inspection':
    case 'classification':
    case 'positioning':
    case 'discharge':
      return 'Running';
    case 'paused':
      return 'Paused';
    case 'complete':
      return 'Completed';
    case 'estopped':
      return 'Stopped';
    case 'standby':
    default:
      return 'Idle';
  }
}

export function formatSimStepLabel(
  stage: StlMotionTelemetry['cycleStage'] | undefined,
  pausedFrom: StlMotionTelemetry['pausedFromStage'] | undefined,
): string {
  const eff = stage === 'paused' ? (pausedFrom ?? 'standby') : (stage ?? 'standby');
  switch (eff) {
    case 'waste_input':
      return '1 / 6 · Waste Input';
    case 'inspection':
      return '2 / 6 · Conceptual Inspection';
    case 'classification':
      return '3 / 6 · Manual Classification';
    case 'positioning':
      return '4 / 6 · Carousel Positioning';
    case 'discharge':
      return '5 / 6 · Trapdoor Discharge';
    case 'complete':
      return '6 / 6 · Cycle Complete';
    case 'estopped':
      return 'Halted (Software Stop)';
    case 'standby':
    default:
      return 'Standby (Ready)';
  }
}
