
// ポーズ・トゥ・ポーズ(Three.js)。キーポーズ表と補間の緩急で姿勢が決まる。
export const POSE_TO_POSE_LOOP = 6;
export type PoseState = { y: number; lean: number; arm: number; leg: number; knee: number; scaleY: number; keyName: string; segU: number };
type Key = { t: number; y: number; lean: number; arm: number; leg: number; knee: number; scaleY: number; name: string };
const KEYS: Key[] = [
  { t: 0, y: 0, lean: 0, arm: 0, leg: 0, knee: 5, scaleY: 1, name: "構え" },
  { t: 0.9, y: -0.28, lean: 28, arm: -38, leg: 52, knee: 85, scaleY: 0.9, name: "しゃがみ" },
  { t: 1.7, y: 0.18, lean: -8, arm: 155, leg: -14, knee: 5, scaleY: 1.08, name: "伸び上がり" },
  { t: 2.7, y: 0.85, lean: 12, arm: 95, leg: 68, knee: 80, scaleY: 1, name: "空中" },
  { t: 3.7, y: -0.3, lean: 32, arm: -22, leg: 58, knee: 92, scaleY: 0.88, name: "着地" },
  { t: 4.7, y: 0, lean: 2, arm: 6, leg: 4, knee: 8, scaleY: 1, name: "回復" },
  { t: 6, y: 0, lean: 0, arm: 0, leg: 0, knee: 5, scaleY: 1, name: "構え" },
];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const s = clamp01((x - a) / (b - a)); return s * s * (3 - 2 * s); };
export function poseToPoseState(t: number, on: boolean): PoseState {
  const tt = ((t % POSE_TO_POSE_LOOP) + POSE_TO_POSE_LOOP) % POSE_TO_POSE_LOOP;
  let i = 1;
  while (i < KEYS.length - 1 && tt > KEYS[i]!.t) i++;
  const a = KEYS[i - 1]!, b = KEYS[i]!;
  const u = clamp01((tt - a.t) / (b.t - a.t));
  const e = on ? smooth(0.28, 0.88, u) : u;
  const L = (x: number, y: number) => x + (y - x) * e;
  return { y: L(a.y, b.y), lean: L(a.lean, b.lean), arm: L(a.arm, b.arm), leg: L(a.leg, b.leg),
    knee: L(a.knee, b.knee), scaleY: on ? L(a.scaleY, b.scaleY) : 1,
    keyName: u < 0.5 ? a.name : b.name, segU: u };
}
