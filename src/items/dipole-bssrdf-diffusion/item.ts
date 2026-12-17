/* ダイポール近似の表面下散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dipole-bssrdf-diffusion",
  cat: "volumetrics",
  kind: "shader",
  order: 2210,
  title: "ダイポール近似の表面下散乱",
  aka: ["Dipole BSSRDF"],
  summary: "ダイポール近似は半無限媒質内の拡散を、表面の上下に置いた正負の点光源の組で表し、入射点から離れた場所の出射光を求める。デモでは光の当たった点の周りに柔らかく広がる明るさとして見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "当たった点だけが光る", on: "周囲へ柔らかく広がる" },
  values: ["loop 8s", "count 88 · freq 16", "cycles 4 / loop · amp 0.405", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;
