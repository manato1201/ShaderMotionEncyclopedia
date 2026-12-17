/* ベイリンググレア(広い散乱) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "veiling-glare-psf",
  cat: "screen",
  kind: "shader",
  order: 2120,
  title: "ベイリンググレア(広い散乱)",
  aka: ["Veiling Glare"],
  summary: "強い光の一部が画面全体へ薄く散ると、暗部が持ち上がって全体が白っぽくなる。デモでは勾配の板の暗い側が持ち上がる様子として見せる。",
  loop: 5,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "黒が締まって見える", on: "全体が薄く白く浮く" },
  values: ["loop 5s", "count 79 · freq 6", "cycles 4 / loop · amp 0.55", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
