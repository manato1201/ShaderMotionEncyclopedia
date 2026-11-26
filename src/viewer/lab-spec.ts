/* ラボの項目(カメラ・ライト・仕上げ)の範囲と初期値。範囲の端でも NaN・真っ黒・真っ白にならない値にしてある
   (verify:render が最小・最大で描いて確かめる)。 */
import type { Tone } from "../kit/post";

export type LabState = {
  lens: number; // 画角の倍率(被写体の大きさは保つ)
  yaw: number; // 水平アングル(度)
  pitch: number; // 高さアングル(度)
  bokeh: number; // ボケ 0..1
  lightDir: number; // 光の向き(水平の回転・度)
  lightPower: number; // 光の強さ(倍率)
  exposure: number; // 露出(EV)
  bloom: number; // ブルーム
  grain: number;
  vignette: number;
  ca: number; // 色収差
  tone: Tone;
};

export type NumKey = Exclude<keyof LabState, "tone">;

export type LabSpec = {
  key: NumKey;
  group: "camera" | "light" | "finish";
  label: string;
  min: number;
  max: number;
  step: number;
  def: number;
  format(v: number): string;
};

const sign = (v: number, d = 0) => `${v > 0 ? "+" : ""}${v.toFixed(d)}`;

export const LAB_SPECS: LabSpec[] = [
  { key: "lens", group: "camera", label: "画角", min: 0.55, max: 1.8, step: 0.01, def: 1, format: (v) => `×${v.toFixed(2)}` },
  { key: "yaw", group: "camera", label: "水平アングル", min: -60, max: 60, step: 1, def: 0, format: (v) => `${sign(v)}°` },
  { key: "pitch", group: "camera", label: "高さアングル", min: -20, max: 35, step: 1, def: 0, format: (v) => `${sign(v)}°` },
  { key: "bokeh", group: "camera", label: "ボケ", min: 0, max: 1, step: 0.01, def: 0, format: (v) => (v === 0 ? "なし" : v.toFixed(2)) },
  { key: "lightDir", group: "light", label: "光の向き", min: -180, max: 180, step: 1, def: 0, format: (v) => `${sign(v)}°` },
  { key: "lightPower", group: "light", label: "光の強さ", min: 0.35, max: 2, step: 0.01, def: 1, format: (v) => `${Math.round(v * 100)}%` },
  { key: "exposure", group: "light", label: "露出", min: -1.5, max: 1.5, step: 0.05, def: 0, format: (v) => `${sign(v, 2)} EV` },
  { key: "bloom", group: "light", label: "ブルーム", min: 0, max: 2, step: 0.01, def: 0.8, format: (v) => `${Math.round(v * 100)}%` },
  { key: "grain", group: "finish", label: "グレイン", min: 0, max: 0.16, step: 0.002, def: 0.03, format: (v) => v.toFixed(3) },
  { key: "vignette", group: "finish", label: "周辺減光", min: 0, max: 1, step: 0.01, def: 0.35, format: (v) => v.toFixed(2) },
  { key: "ca", group: "finish", label: "色収差", min: 0, max: 0.012, step: 0.0002, def: 0.0012, format: (v) => v.toFixed(4) },
];

export const LAB_DEFAULTS: LabState = {
  ...(Object.fromEntries(LAB_SPECS.map((s) => [s.key, s.def])) as Record<NumKey, number>),
  tone: "none",
};

export const LAB_GROUPS: { id: LabSpec["group"]; label: string }[] = [
  { id: "camera", label: "カメラ" },
  { id: "light", label: "ライト" },
  { id: "finish", label: "仕上げ" },
];
