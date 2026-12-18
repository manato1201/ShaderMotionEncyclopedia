/* テキストスクランブル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "text-scramble",
  cat: "motion-ui",
  kind: "motion",
  order: 470,
  title: "テキストスクランブル",
  aka: ["Text Scramble", "文字化け演出", "デコード", "グリッチテキスト"],
  summary:
    "文字がランダムな記号に化けながら、左から順に正しい文字へ確定していく演出。確定前の文字は高速で入れ替わり、確定した文字は静止するので、読み取れる範囲が広がっていく。",
  loop: 6,
  uses: ["ui", "film", "game"],
  impressions: ["brisk", "tense"],
  compare: { off: "ただ浮かび上がる文字", on: "化けながら確定する文字" },
  values: [
    "loop 6s",
    "入れ替え scrambleRate 18回/秒",
    "確定の速さ resolveAmt 1.00",
    "文字 SHADER MOTION 12字",
    "確定 左から順に",
  ],
  related: ["glitch-slice", "hologram-scan"],
};
export default meta;
