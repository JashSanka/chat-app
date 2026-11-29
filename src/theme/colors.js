import { palettes } from './palettes';

let activePalette = palettes.light;
export function setActivePalette(theme) { activePalette = palettes[theme] || palettes.light; }
export const colors = new Proxy({}, { get: (_, key) => activePalette[key] });
