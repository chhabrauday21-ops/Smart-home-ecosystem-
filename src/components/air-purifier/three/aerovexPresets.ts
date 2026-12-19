export type AerovexCameraPresetId =
  | 'hero'
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'top'
  | 'side';

export interface AerovexCameraPreset {
  id: AerovexCameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const AEROVEX_CAMERA_PRESETS: ReadonlyArray<AerovexCameraPreset> = [
  { id: 'front', label: 'Front View', position: [0, 1.28, 3.6], target: [0, 1.1, 0] },
  { id: 'rear', label: 'Rear View', position: [0, 1.28, -3.6], target: [0, 1.1, 0] },
  { id: 'left', label: 'Left View', position: [-3.6, 1.28, 0], target: [0, 1.1, 0] },
  { id: 'right', label: 'Right View', position: [3.6, 1.28, 0], target: [0, 1.1, 0] },
  { id: 'top', label: 'Top View', position: [0, 3.85, 0.24], target: [0, 1.25, 0] },
  { id: 'hero', label: 'Isometric View', position: [2.42, 1.82, 3.0], target: [0, 1.1, 0] },
];
