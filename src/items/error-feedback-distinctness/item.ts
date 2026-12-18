/* エラー時の横揺れ(入力フォーム) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "error-feedback-distinctness",
  cat: "motion-ui",
  kind: "motion",
  order: 130,
  title: "エラー時の横揺れ(入力フォーム)",
  aka: ["Error Feedback Distinctness"],
  summary: "ログイン失敗のとき入力欄が短く横に揺れると、文字を読まなくても失敗だと分かる。成功の弾みとは違う専用の動きにすることが要点。",
  loop: 10,
  uses: ["ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "成功と同じ弾みで紛らわしい", on: "失敗専用の横揺れで知らせる" },
  values: ["loop 10s", "横揺れ 振幅 26px · 約9Hz", "減衰 exp(−3.2t)"],
};
export default meta;
