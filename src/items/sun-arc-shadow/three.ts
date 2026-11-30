// 日の弧と影の回り(Three.js)
// 太陽は傾いた円の上を回る。角度 φ(0° = 東の地平、90° = 南中、180° = 西の地平)と、弧の傾き λ から
//   d = (cos φ, sin φ · cos λ, −sin φ · sin λ)      … 地面から太陽へ向かう向き(長さ 1)
// 高さ h の物の影の長さは h / tan(仰角) = h · √(dx² + dz²) / dy、向きは太陽と反対の水平方向。
// 平行光(DirectionalLight)をこの向きに置くだけで、影が回りながら伸び縮みする。
import * as THREE from "three";

export type SunArc = {
  /** 弧の傾き λ(度。0 = 真上を通る) */
  tilt: number;
  /** 1 ループで動く角度 φ の始まりと終わり(度) */
  from: number;
  to: number;
  loop: number;
};

/** 時刻 t の太陽の角度 φ(度)。ループの頭と尻はどちらも地平の下(夜)なので、つなぎ目が見えない */
export function sunAngle(t: number, s: SunArc): number {
  const u = (((t % s.loop) + s.loop) % s.loop) / s.loop;
  return THREE.MathUtils.lerp(s.from, s.to, u);
}

/** 地面から太陽へ向かう向き */
export function sunDirection(
  phiDeg: number,
  tiltDeg: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  const p = THREE.MathUtils.degToRad(phiDeg);
  const l = THREE.MathUtils.degToRad(tiltDeg);
  return out.set(
    Math.cos(p),
    Math.sin(p) * Math.cos(l),
    -Math.sin(p) * Math.sin(l),
  );
}

/** 仰角(度) */
export function elevationDeg(dir: THREE.Vector3): number {
  return THREE.MathUtils.radToDeg(
    Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)),
  );
}

/** 高さ h の物の影の長さ(太陽が地平の下なら Infinity) */
export function shadowLength(height: number, dir: THREE.Vector3): number {
  return dir.y <= 0 ? Infinity : (height * Math.hypot(dir.x, dir.z)) / dir.y;
}

const WARM = new THREE.Color("#ffa060");
const NOON = new THREE.Color("#fff3e6");

/** 平行光を太陽の向きに置く。地平の近くでは弱く暖かい色、高いほど白く強く */
export function applySun(
  light: THREE.DirectionalLight,
  focus: THREE.Vector3,
  dir: THREE.Vector3,
  intensity: number,
): void {
  light.position.copy(focus).addScaledVector(dir, 14);
  light.target.position.copy(focus);
  const up = THREE.MathUtils.smoothstep(dir.y, 0, 0.12); // 地平の下では 0
  light.intensity = intensity * up;
  light.color
    .copy(WARM)
    .lerp(NOON, THREE.MathUtils.smoothstep(dir.y, 0.05, 0.5));
}
