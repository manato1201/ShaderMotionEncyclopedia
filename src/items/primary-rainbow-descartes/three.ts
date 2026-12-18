/* 虹(主虹42°・副虹51°)(Three.js)
   反太陽点からの半径角で色帯を決める芯。デモの空・雨粒420個は demo.ts が組む。 */

export const LOOP = 5;
export const PRIMARY_ANGLE_DEG = 42;
export const SECONDARY_ANGLE_DEG = 51;
export const RAIN_COUNT = 420;

/** 半径角 angleDeg での虹の色 [r,g,b](0..1)と強さ。主虹は外が赤・内が紫、副虹は逆 */
export function rainbowColor(angleDeg: number): { rgb: [number, number, number]; strength: number } {
  const spectrum = (x: number): [number, number, number] => {
    const stops: [number, number, number][] = [
      [0.50, 0.25, 0.85], [0.20, 0.45, 0.95], [0.20, 0.85, 0.45], [0.98, 0.85, 0.20], [0.95, 0.25, 0.18],
    ];
    const u = Math.min(0.999, Math.max(0, x)) * (stops.length - 1);
    const i = Math.floor(u);
    const f = u - i;
    const a = stops[i]!;
    const b = stops[i + 1]!;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  if (angleDeg >= 40 && angleDeg <= 44) {
    return { rgb: spectrum((angleDeg - 40) / 4), strength: 0.85 };
  }
  if (angleDeg >= 50 && angleDeg <= 54) {
    return { rgb: spectrum(1 - (angleDeg - 50) / 4), strength: 0.40 };
  }
  return { rgb: [0, 0, 0], strength: 0 };
}
