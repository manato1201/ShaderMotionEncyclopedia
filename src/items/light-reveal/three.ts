// 暗転から明かりがつく(Three.js)
// 照明を 1 灯ずつ順に上げる: 環境光(形の影だけが見える)→ キーライト(立体と影)→ 逆光(輪郭が浮く)。
// 各灯の強さは「始まりと終わりの時刻」の smoothstep で決めるので、t だけで決まる。
import * as THREE from "three";

export type Cue = { from: number; to: number };
export type LightCues = { ambient: Cue; key: Cue; rim: Cue; out: Cue };

const smooth = (a: number, b: number, x: number) => {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
};

/** 時刻 t の各灯の強さ(0..1)。out の間に全部が 0 へ戻る */
export function lightLevels(
  c: LightCues,
  t: number,
): { ambient: number; key: number; rim: number } {
  const fade = 1 - smooth(c.out.from, c.out.to, t);
  return {
    ambient: smooth(c.ambient.from, c.ambient.to, t) * fade,
    key: smooth(c.key.from, c.key.to, t) * fade,
    rim: smooth(c.rim.from, c.rim.to, t) * fade,
  };
}

/** 照明の一式。base は全部ついたときの強さ */
export type Rig = {
  hemi: THREE.HemisphereLight;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  base: { hemi: number; key: THREE.Color; rim: number };
};

/** 強さを当てる。キーは色に掛ける(強さの値は別の調整のために残しておける) */
export function applyLevels(
  r: Rig,
  lv: { ambient: number; key: number; rim: number },
): void {
  r.hemi.intensity = r.base.hemi * lv.ambient;
  r.key.color.copy(r.base.key).multiplyScalar(lv.key);
  r.rim.intensity = r.base.rim * lv.rim;
}
