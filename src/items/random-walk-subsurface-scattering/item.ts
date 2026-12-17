/* ランダムウォーク表面下散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "random-walk-subsurface-scattering",
  cat: "volumetrics",
  kind: "shader",
  order: 2230,
  title: "ランダムウォーク表面下散乱",
  aka: ["Random Walk SSS"],
  summary: "ランダムウォークSSSは光子が内部で散乱を繰り返す経路をサンプリングし、薄い部分や不均一な材質でも物理に沿った出射を求める。デモでは内部をさまよって出てくる光の経路として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "近似式では薄部が合わない", on: "経路追跡で薄部も表せる" },
  values: ["loop 4s", "count 102 · freq 8", "cycles 2 / loop · amp 0.495", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
