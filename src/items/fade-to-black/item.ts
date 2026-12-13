/* 黒へのフェード(暗転) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fade-to-black",
  cat: "transition",
  kind: "motion",
  order: 1000,
  title: "黒へのフェード(暗転)",
  aka: ["Fade to Black", "暗転", "フェードアウト・イン"],
  summary: "場面の終わりに画面全体を黒へ落とし、真っ暗な一瞬に場面を入れ替えてから次の場面を明るく戻す。時間の経過や章の区切りを、言葉なしで伝えるいちばん素直なつなぎ方。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "黒へ落として入れ替える" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "入れ替え 3.0s / 8.0s(真っ暗の瞬間)",
    "暗さ = sin(πp)、p は遷移の進行",
    "保持なし(山の一点で入れ替え)",
  ],
  related: ["dip-to-white", "cross-dissolve-scenes", "iris-wipe"],
};
export default meta;
