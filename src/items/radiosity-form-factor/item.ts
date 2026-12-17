/* ラジオシティ(形態係数) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radiosity-form-factor",
  cat: "lighting",
  kind: "shader",
  order: 2660,
  title: "ラジオシティ(形態係数)",
  aka: ["Radiosity"],
  summary: "拡散面同士の光のやり取りは形態係数で表せるため、解けば色移りを含む大域照明が得られる。デモでは面の明るさが互いに影響し合って落ち着く様子として見せる。",
  loop: 4,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "直接光だけの面", on: "互いに照らし合う面" },
  values: ["loop 4s", "count 74 · freq 13", "cycles 4 / loop · amp 0.27", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
