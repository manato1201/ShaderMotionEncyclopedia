/* レイリー散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rayleigh-scattering",
  cat: "optics",
  kind: "shader",
  order: 2180,
  title: "レイリー散乱",
  aka: ["Rayleigh Scattering"],
  summary: "空気分子は短波長を強く散らすため空は青く、長い経路を通る夕日は青を失って赤くなる。デモでは光路の長さで色が青から赤へ変わる様子として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "色の変わらない光", on: "経路で青から赤へ変わる光" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#38bdf8 → #f97316 → #1e293b"],
};
export default meta;
