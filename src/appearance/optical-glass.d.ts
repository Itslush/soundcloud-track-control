export function supportsSvgBackdrop(): boolean;
export function updateOpticalGlassIntensity(
  svg: Element | null | undefined,
  intensityPercent?: number,
): void;
export function createOpticalGlassSvg(
  doc: Document,
  prefix?: string,
  intensityPercent?: number,
): Element | null;
