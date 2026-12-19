import React from 'react';
import { ExplodeGroupId } from './WasteSorterStlCanvas';

export interface ExplodeGroupDef {
  id: ExplodeGroupId;
  label: string;
  color: string;
  countText: string;
}

export const EXPLODE_GROUPS: readonly ExplodeGroupDef[] = [
  { id: 'frame', label: 'Base & Frame', color: '#242c3b', countText: '3 STL' },
  { id: 'rods', label: 'Structural Rods', color: '#39465a', countText: '18 inst.' },
  { id: 'panels', label: 'Enclosure Panels', color: '#1b222e', countText: '12 inst.' },
  { id: 'shaft', label: 'Central Shaft', color: '#adb8c2', countText: '3 STL' },
  { id: 'carousel', label: 'Carousel & Bins', color: '#46b980', countText: '5 inst.' },
  { id: 'gearbox', label: 'Gear Train', color: '#c9a66b', countText: '4 STL' },
  { id: 'hopper', label: 'Hopper & Trapdoor', color: '#73b3a2', countText: '2 STL' },
  { id: 'linkage', label: 'Linkage & Hinge', color: '#cbd5dc', countText: '2 STL' },
  { id: 'unidentified', label: 'Unidentified (pivot_pin)', color: '#c4836e', countText: '1 STL' },
] as const;

export interface AssemblySequenceStepDef {
  step: number;
  title: string;
  files: string;
  note: string;
}

export const ILLUSTRATIVE_ASSEMBLY_SEQUENCE: readonly AssemblySequenceStepDef[] = [
  {
    step: 1,
    title: 'Base and frame',
    files: 'base.stl, connector_ring.stl, rim_with_gearbox_and_hopper_hooks.stl',
    note: 'Lower hexagonal base, mid-tier connector ring, and upper rim.',
  },
  {
    step: 2,
    title: 'Structural rods',
    files: 'rod_bottom_A_x6.stl, rod_bottom_B_x6.stl, rod_top_x6.stl',
    note: '18 × Ø10 mm corner structural rods across lower and upper tiers.',
  },
  {
    step: 3,
    title: 'Enclosure panels',
    files: 'panel_bottom_FIXED_x3.stl, panel_bottom_DOOR_x3.stl, panel_top_x6.stl',
    note: '3 fixed lower panels, 3 door panels, and 6 upper side panels.',
  },
  {
    step: 4,
    title: 'Central shaft',
    files: 'center_rod_1.stl, center_rod_2.stl, center_rod_3_gear.stl, pivot_pin.stl',
    note: 'Ø16 mm three-part vertical shaft stack (plus pivot_pin beneath platform, role unconfirmed).',
  },
  {
    step: 5,
    title: 'Carousel platform and bins',
    files: 'platform.stl, bin_x4.stl (×4)',
    note: 'Circular Ø184 mm rotating platform and four identical 84°-span sector bins.',
  },
  {
    step: 6,
    title: 'Gear train',
    files: 'gear_tray.stl, compound_gear_B.stl, compound_gear_A.stl, motor_pinion.stl',
    note: 'Top gearbox tray and compound spur gears. Drive motor is absent from STL repo.',
  },
  {
    step: 7,
    title: 'Hopper and trapdoor',
    files: 'Hopper.stl, _trapdoor.stl, link_bar.stl, hinge_pin 3mm.stl',
    note: 'Intake hopper, hinged trapdoor, link bar, and 3 mm hinge pin. Servo absent from STL repo.',
  },
] as const;

export interface WasteSorterExplodedPanelProps {
  explodeAmount: number;
  onExplodeAmountChange: (val: number) => void;
  explodeGroupAmounts: Record<ExplodeGroupId, number>;
  onExplodeGroupChange: (id: ExplodeGroupId, val: number) => void;
  onExplodeAll: () => void;
  onReassembleAll: () => void;
  ghostedSurrounding: boolean;
  onToggleGhost: () => void;
  isolatedPartLabel: string | null;
  onExitIsolation: () => void;
  onHideAll: () => void;
  onShowAll: () => void;
  onResetAssembly: () => void;
  sequenceStep: number | null;
  sequencePlaying: boolean;
  onSelectSequenceStep: (step: number | null) => void;
  onToggleSequencePlay: () => void;
  onStepSequencePrev: () => void;
  onStepSequenceNext: () => void;
  fallbackActive: boolean;
}

export const WasteSorterExplodedPanel: React.FC<WasteSorterExplodedPanelProps> = ({
  explodeAmount,
  onExplodeAmountChange,
  explodeGroupAmounts,
  onExplodeGroupChange,
  onExplodeAll,
  onReassembleAll,
  ghostedSurrounding,
  onToggleGhost,
  isolatedPartLabel,
  onExitIsolation,
  onHideAll,
  onShowAll,
  onResetAssembly,
  sequenceStep,
  sequencePlaying,
  onSelectSequenceStep,
  onToggleSequencePlay,
  onStepSequencePrev,
  onStepSequenceNext,
  fallbackActive,
}) => {
  const activeSeqDef =
    sequenceStep !== null
      ? ILLUSTRATIVE_ASSEMBLY_SEQUENCE.find((s) => s.step === sequenceStep) ?? null
      : null;

  return (
    <div className="space-y-3 pt-2 border-t border-white/[0.06]">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-elevated-surface/55 border border-white/[0.07] p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onExplodeAll}
            className="h-8 px-2.5 rounded border border-primary/50 bg-primary/15 text-primary font-mono text-[11px] hover:bg-primary/25 disabled:opacity-40"
          >
            Explode All
          </button>
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onReassembleAll}
            className="h-8 px-2.5 rounded border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/45 font-mono text-[11px] disabled:opacity-40"
          >
            Reassemble All
          </button>
          <button
            type="button"
            disabled={fallbackActive}
            aria-pressed={ghostedSurrounding}
            onClick={onToggleGhost}
            className={`h-8 px-2.5 rounded border font-mono text-[11px] transition-colors disabled:opacity-40 ${
              ghostedSurrounding
                ? 'bg-primary text-primary-background border-primary font-medium'
                : 'bg-primary-background text-secondary-text border-white/[0.12] hover:text-primary-text'
            }`}
          >
            Ghosted Mode
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onHideAll}
            className="h-7 px-2 rounded border border-white/[0.1] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] disabled:opacity-40"
          >
            Hide All
          </button>
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onShowAll}
            className="h-7 px-2 rounded border border-white/[0.1] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] disabled:opacity-40"
          >
            Show All
          </button>
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onResetAssembly}
            className="h-7 px-2.5 rounded border border-primary/40 bg-primary/[0.08] text-primary hover:bg-primary/[0.16] font-mono text-[10px] disabled:opacity-40"
          >
            Reset Assembly
          </button>
        </div>
      </div>

      {/* Isolation indicator */}
      {isolatedPartLabel ? (
        <div className="rounded border border-primary/45 bg-primary/10 px-2.5 py-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] text-primary truncate">
            Isolated component: {isolatedPartLabel}
            {ghostedSurrounding ? ' (surrounding ghosted)' : ''}
          </span>
          <button
            type="button"
            onClick={onExitIsolation}
            className="font-mono text-[10px] px-2 py-0.5 rounded border border-primary/50 bg-primary-background text-primary hover:bg-primary/15 shrink-0"
          >
            Exit Isolation
          </button>
        </div>
      ) : null}

      {/* Continuous Global Explode Distance + Individual Subsystem Sliders */}
      <div className="rounded bg-elevated-surface/50 border border-white/[0.07] p-2.5 space-y-2.5">
        <div className="flex items-center gap-3">
          <label
            htmlFor="ws-global-explode"
            className="font-mono text-[10px] uppercase text-primary-text whitespace-nowrap"
          >
            Exploded Distance
          </label>
          <input
            id="ws-global-explode"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={explodeAmount}
            disabled={fallbackActive}
            onChange={(e) => onExplodeAmountChange(Number.parseFloat(e.target.value))}
            className="flex-1 accent-[#46b980] cursor-pointer disabled:opacity-40"
          />
          <span className="font-mono text-[11px] text-primary tabular-nums w-10 text-right">
            {Math.round(explodeAmount * 100)}%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-white/[0.06]">
          {EXPLODE_GROUPS.map((grp) => {
            const val = explodeGroupAmounts[grp.id] ?? 0;
            const effectivePct = Math.round(Math.max(explodeAmount, val) * 100);
            return (
              <div
                key={grp.id}
                className="rounded bg-primary-background/75 border border-white/[0.06] px-2 py-1.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-primary-text truncate">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: grp.color }}
                    />
                    <span className="truncate">{grp.label}</span>
                  </span>
                  <span className="font-mono text-[9px] text-secondary-text tabular-nums shrink-0">
                    {effectivePct}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={`Explode ${grp.label}`}
                  min={0}
                  max={1}
                  step={0.01}
                  value={Math.max(explodeAmount, val)}
                  disabled={fallbackActive}
                  onChange={(e) => onExplodeGroupChange(grp.id, Number.parseFloat(e.target.value))}
                  className="w-full h-1.5 accent-[#46b980] cursor-pointer disabled:opacity-40"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Illustrative 7-Step Assembly Sequence */}
      <div className="rounded bg-elevated-surface/50 border border-white/[0.07] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase text-primary">
              Illustrative Assembly Sequence (1–7)
            </span>
            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#221d14] border border-[#c9a35b]/40 text-[#e8cf9b]">
              NOT VERIFIED ORDER
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={fallbackActive}
              onClick={onStepSequencePrev}
              aria-label="Previous assembly step"
              className="h-7 px-2 rounded border border-white/[0.12] bg-primary-background font-mono text-[10px] text-secondary-text hover:text-primary-text disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={fallbackActive}
              onClick={onToggleSequencePlay}
              className={`h-7 px-2.5 rounded border font-mono text-[10px] disabled:opacity-40 ${
                sequencePlaying
                  ? 'bg-primary text-primary-background border-primary font-medium'
                  : 'bg-primary/15 text-primary border-primary/50 hover:bg-primary/25'
              }`}
            >
              {sequencePlaying ? 'Pause' : sequenceStep !== null && sequenceStep < 7 ? 'Resume' : 'Play Sequence'}
            </button>
            <button
              type="button"
              disabled={fallbackActive}
              onClick={onStepSequenceNext}
              aria-label="Next assembly step"
              className="h-7 px-2 rounded border border-white/[0.12] bg-primary-background font-mono text-[10px] text-secondary-text hover:text-primary-text disabled:opacity-40"
            >
              Next
            </button>
            {sequenceStep !== null ? (
              <button
                type="button"
                onClick={() => onSelectSequenceStep(null)}
                className="h-7 px-2 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text font-mono text-[10px]"
              >
                Show All
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
          {ILLUSTRATIVE_ASSEMBLY_SEQUENCE.map((item) => {
            const active = sequenceStep === item.step;
            const installed = sequenceStep !== null && item.step < sequenceStep;
            return (
              <button
                key={item.step}
                type="button"
                disabled={fallbackActive}
                onClick={() => onSelectSequenceStep(item.step)}
                className={`text-left rounded border px-2 py-1.5 transition-colors disabled:opacity-40 ${
                  active
                    ? 'border-primary bg-primary/15 text-primary'
                    : installed
                      ? 'border-primary/35 bg-primary/[0.06] text-primary-text'
                      : 'border-white/[0.08] bg-primary-background text-secondary-text hover:text-primary-text'
                }`}
              >
                <span className="font-mono text-[9px] uppercase block opacity-80">
                  Step {item.step}
                </span>
                <span className="font-mono text-[10px] block truncate leading-tight">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        {activeSeqDef ? (
          <div className="rounded bg-primary-background/80 border border-primary/25 px-2.5 py-1.5 font-mono text-[10px] space-y-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-primary font-medium">
                Step {activeSeqDef.step}: {activeSeqDef.title}
              </span>
              <span className="text-[9px] text-secondary-text truncate">{activeSeqDef.files}</span>
            </div>
            <p className="text-secondary-text text-[10px] leading-snug">{activeSeqDef.note}</p>
          </div>
        ) : null}

        <p className="font-mono text-[9px] text-secondary-text leading-snug">
          Illustrative order only — not claimed as the manufacturer&apos;s verified assembly order.
          Displays solely the original STL files from the repository (no invented screws, bearings,
          motors, or brackets).
        </p>
      </div>
    </div>
  );
};
