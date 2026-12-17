/* スクリーンスペースGI — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-space-gi",
  cat: "lighting",
  kind: "shader",
  order: 2620,
  title: "スクリーンスペースGI",
  aka: ["Screen Space Global Illumination"],
  summary: "画面内の明るい面へ向けてレイを進めれば、追加のシーン情報なしで色移りの近似が得られる。デモでは板の色が隣の面へにじむ様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "跳ね返りのない画面", on: "画面内の色が移る" },
  values: ["loop 5s", "count 46 · freq 7", "cycles 4 / loop · amp 0.39", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
