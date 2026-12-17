/* 手続き的歩行の足配置 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "procedural-gait-foot-placement",
  cat: "constraints",
  kind: "motion",
  order: 2270,
  title: "手続き的歩行の足配置",
  aka: ["Procedural Gait Foot Placement"],
  summary: "斜面や段差でも足が地面に合う位置へ置かれるため、決まった歩行アニメーションなしに歩ける。デモでは足跡が進路に沿って置かれていく様子として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "決まった歩行を再生するだけ", on: "地形に応じて足を置く" },
  values: ["loop 8s", "count 64 · freq 7", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
