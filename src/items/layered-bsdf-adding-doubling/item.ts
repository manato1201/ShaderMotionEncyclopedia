/* 積層BSDFの加算・倍加法 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "layered-bsdf-adding-doubling",
  cat: "lighting",
  kind: "shader",
  order: 2260,
  title: "積層BSDFの加算・倍加法",
  aka: ["Layered BSDF (Adding-Doubling)"],
  summary: "上の層で反射し、下の層で反射して戻る光まで合成すると、層の順序や厚みで見えが変わる。デモでは球の艶の下に色の層が透ける様子として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "単層の反射", on: "層間反射を含む反射" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
