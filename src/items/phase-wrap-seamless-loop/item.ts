/* シームレスループ(継ぎ目なく巡る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-wrap-seamless-loop",
  cat: "motion-basic",
  kind: "motion",
  order: 170,
  title: "シームレスループ(継ぎ目なく巡る)",
  aka: ["Phase Wrap Loop"],
  summary: "位相を周期の剰余で表し、変化の係数を整数周期にそろえるとループの頭と尾が一致する。観覧車が継ぎ目なく回り続ける様子と、1 ループで 2.35 回転して頭で角度が跳ぶ場合を比べる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "ループの頭で角度が跳ぶ", on: "継ぎ目なく回り続ける観覧車" },
  values: ["loop 4s", "2.00 回転 / 2.35 回転", "継ぎ目の跳び 0° / 126°", "ゴンドラ 8 台"],
};
export default meta;
