/* ストレート・アヘッド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "straight-ahead",
  cat: "motion-basic",
  kind: "motion",
  order: 280,
  title: "ストレート・アヘッド",
  aka: ["Straight Ahead", "逐次描画", "ポーズ・トゥ・ポーズ", "オニオンスキン"],
  summary:
    "最初から順に1コマずつ描いていく作り方。生き物の跳ね回る動きが予測できない方向へ転がり、潰れと伸びが大胆になる。描き足されたコマの残像が列になって残る。決めたポーズの間を埋める作り方と比べる。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "soft"],
  compare: { off: "決めたポーズの間を埋める", on: "1コマずつ描き進める" },
  values: [
    "loop 6s",
    "描画 12コマ/秒",
    "跳ねの高さ hopHeight 0.55",
    "揺らぎ jitterAmt 1.00",
    "残像 5体(2コマ間隔)",
  ],
  related: ["hold-pose-timing", "bounce-decay"],
};
export default meta;
