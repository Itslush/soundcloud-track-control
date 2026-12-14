export function createStarMotion(
  paint: (x: number, y: number) => void,
  view?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>,
): (speed: number) => void;
export function animateStarLayers(layers: Element[]): (speed: number) => void;
export function createStarLayers(
  stars: HTMLElement,
  distant: HTMLElement,
  view: Window,
): (speed: number) => void;
