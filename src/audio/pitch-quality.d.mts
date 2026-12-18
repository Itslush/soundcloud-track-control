export type PitchQuality = 'low' | 'fast' | 'default' | 'high';
export type PeakProtectionMode = 'soft' | 'soft-4x' | 'limiter';
export interface PitchOptions {
  quality: PitchQuality;
  tonalityHz: number;
  preserveFormants: boolean;
  formantShift: number;
  formantBaseHz: number;
  peakMode: PeakProtectionMode;
  wavBitDepth: 16 | 24;
}
export const pitchTiming: Readonly<{ blockMs: number; intervalMs: number }>;
export const offlinePitchTiming: Readonly<{
  blockMs: number;
  intervalMs: number;
  splitComputation: boolean;
}>;
export const peakProtectionKey: string;
export const PITCH_OPTIONS_STORAGE: string;
export const DEFAULT_PITCH_OPTIONS: Readonly<PitchOptions>;
export function normalizePitchOptions(input?: Partial<PitchOptions>): PitchOptions;
export function validPitchOptions(value: unknown): boolean;
export function readPitchOptions(storage?: Storage): PitchOptions;
export function pitchConfigFor(
  options?: Partial<PitchOptions>,
  flags?: { offline?: boolean },
): { preset?: string; blockMs: number; intervalMs: number; splitComputation: boolean };
export function pitchScheduleFor(
  semitones: number,
  engine: string,
  options?: Partial<PitchOptions>,
): {
  active: true;
  semitones: number;
  engine: string;
  tonalityHz: number;
  preserveFormants: boolean;
  formantShift: number;
  formantBaseHz: number;
};
export function pitchScheduleKey(
  semitones: number,
  engine: string,
  options?: Partial<PitchOptions>,
): string;
export function readPeakProtection(storage?: Storage): boolean;
export function createPitchOutput(
  context: BaseAudioContext,
  destination: AudioNode,
  enabled: boolean,
  mode?: PeakProtectionMode,
): {
  input: GainNode;
  setEnabled(enabled: boolean, mode?: PeakProtectionMode): void;
  setMode(mode: PeakProtectionMode): void;
  dispose(): void;
};
