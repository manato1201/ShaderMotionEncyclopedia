/* 色だけに頼らない符号化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "colorblind-safe-encoding",
  cat: "colorscience",
  kind: "shader",
  order: 2190,
  title: "色だけに頼らない符号化",
  aka: ["Colorblind-Safe Encoding"],
  summary: "色の区別が弱まっても、形や明暗の違いで分類を読み取れる。デモでは市松模様の板として、色以外の明暗の手がかりをなぞらえる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "色が寄ると分類が読めない", on: "形と明度でも分類が読める" },
  values: ["loop 8s", "count 42 · freq 15", "cycles 3 / loop · amp 0.18", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
