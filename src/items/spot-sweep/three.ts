// スポットの走査(Three.js)
// 暗くした舞台で、狭いスポットライトの的(target)を台座から台座へ順に動かす。
// 的は「移る(イージング)→ 留まる」を繰り返す区分の式で決めるので、t だけで位置が決まる。
import * as THREE from "three";

export type Sweep = {
  /** 的が順に留まる点 */
  stops: THREE.Vector3[];
  /** 1 つの点にかける秒数(移る時間 + 留まる時間) */
  step: number;
  /** そのうち移るのにかける秒数 */
  move: number;
};

const smooth = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};

/** 時刻 t の的の位置と、いま照らしている点の番号(移っている間は移る先) */
export function sweepTarget(s: Sweep, t: number, out: THREE.Vector3): number {
  const n = s.stops.length;
  const loop = n * s.step;
  const x = ((t % loop) + loop) % loop;
  const i = Math.floor(x / s.step);
  const from = s.stops[(i + n - 1) % n]!,
    to = s.stops[i]!;
  out.copy(from).lerp(to, smooth((x - i * s.step) / s.move));
  return i;
}

/** 狭いスポットライト(影つき)。position は上から、target は sweepTarget で動かす */
export function createSweepSpot(
  color: THREE.ColorRepresentation,
  intensity: number,
  angleDeg: number,
): THREE.SpotLight {
  const spot = new THREE.SpotLight(
    color,
    intensity,
    0,
    THREE.MathUtils.degToRad(angleDeg),
    0.45,
    0,
  );
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0005;
  return spot;
}
