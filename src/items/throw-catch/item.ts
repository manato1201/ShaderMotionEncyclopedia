/* 投げてキャッチ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "throw-catch",
  cat: "motion-character",
  kind: "motion",
  order: 320,
  title: "投げてキャッチ",
  aka: ["Throw and Catch", "キャッチボール", "投球"],
  summary:
    "腕を振ってボールを放物線で投げ、相手が両手で受け止めて投げ返す。放す瞬間の腕の速さと、受ける瞬間の手の沈み込みが、ボールの重さと勢いを伝える。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "soft"],
  compare: { off: "地面を転がるボール", on: "放物線で投げてキャッチ" },
  values: [
    "loop 4s",
    "距離 3.2",
    "頂点高さ 2.3",
    "飛行 0.9s ×2",
    "受け止め沈み 0.08",
  ],
  related: ["jump-arc", "walk-cycle-bob"]
};
export default meta;
