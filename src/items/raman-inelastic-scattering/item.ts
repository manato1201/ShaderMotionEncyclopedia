/* ラマン散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "raman-inelastic-scattering",
  cat: "optics",
  kind: "shader",
  order: 2200,
  title: "ラマン散乱",
  aka: ["Raman Scattering"],
  summary: "光が分子の振動とエネルギーをやり取りすると、主に波長の長い側へずれた散乱光が出て、分子固有のずれが測れる。デモでは主ピークの脇に小さな副ピークが現れる様子として見せる。",
  loop: 10,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "入射と同じ波長だけ", on: "ずれた副ピークが出る" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
