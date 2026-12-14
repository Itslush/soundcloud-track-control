export const sitePalettes: Record<string, string>;
export function isPalette(value: unknown): value is string;
export function paletteColors(value: unknown): {
  ground: string;
  surface: string;
  accent: string;
  secondary: string;
};
export function renderKey(code: string, palette?: string | null): string;
