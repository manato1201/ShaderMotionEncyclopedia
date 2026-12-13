// 卓上ランプの調光(Three.js)
// 暗くなるほど色を暖かく寄せると、白熱灯のフィラメントが冷える感じが出る。
// 笠の発光と点光源を同じ係数で動かして一体にする。
import * as THREE from "three";

export type LampDim = {
  loop: number; // 絞って戻す秒数
  minLevel: number; // 最小の明るさの割合
  fullColor: string; // 全開の色
  dimColor: string; // 絞ったときの色
};

/** 時刻 t の調光の係数(minLevel〜1)。dim = 0 なら全開 */
export function dimLevel(p: LampDim, t: number, dim = 1): number {
  if (!dim) return 1;
  const u = t / p.loop;
  const tri = 1 - Math.abs(1 - 2 * (u - Math.floor(u)));
  return p.minLevel + (1 - p.minLevel) * tri;
}

/** 調光する点光源。update(t, dim) で強さと色を決め、係数を返す */
export function createDimLamp(
  p: LampDim,
  intensity: number,
): { light: THREE.PointLight; update(t: number, dim?: number): number } {
  const light = new THREE.PointLight(p.fullColor, intensity, 0, 1.5);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0005;
  const full = new THREE.Color(p.fullColor);
  const dimmed = new THREE.Color(p.dimColor);
  return {
    light,
    update(t: number, dim = 1) {
      const level = dimLevel(p, t, dim);
      light.intensity = intensity * level;
      light.color.copy(dimmed).lerp(full, level);
      return level;
    },
  };
}
