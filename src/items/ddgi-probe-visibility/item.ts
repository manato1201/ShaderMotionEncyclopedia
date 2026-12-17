/* DDGI(可視付き動的プローブ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ddgi-probe-visibility",
  cat: "lighting",
  kind: "shader",
  order: 2600,
  title: "DDGI(可視付き動的プローブ)",
  aka: ["Dynamic Diffuse Global Illumination"],
  summary: "プローブごとに周囲の明るさと遮蔽物までの距離を持てば、動く光や物にも追随しつつ壁越しの漏れを減らせる。デモでは格子の点が周囲を測って色を更新する様子として見せる。",
  loop: 10,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "固定された環境光", on: "測り直して更新される環境光" },
  values: ["loop 10s", "count 32 · freq 11", "cycles 2 / loop · amp 0.25", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;
