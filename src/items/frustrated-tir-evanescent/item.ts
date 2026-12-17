/* エバネッセント波とフラストレイテッド全反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frustrated-tir-evanescent",
  cat: "optics",
  kind: "shader",
  order: 2290,
  title: "エバネッセント波とフラストレイテッド全反射",
  aka: ["Frustrated Total Internal Reflection"],
  summary: "全反射でも表面の外側には波長程度の範囲で場が染み出し、別の物質を近づけると光が移る。デモでは二つの板の隙間で光が渡る様子として見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "隙間を渡らない光", on: "近接で隙間を渡る光" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
