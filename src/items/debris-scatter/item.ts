/* デブリ飛散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "debris-scatter",
  cat: "motion-physics",
  kind: "motion",
  order: 100,
  title: "デブリ飛散",
  aka: ["Debris", "破片", "飛散", "瓦礫"],
  summary:
    "壁が吹き飛んで破片が放射状に散り、回転しながら落ちて跳ね、地面に散らばる。初速の向きと大きさのばらつき、重力、跳ね返りの減衰で作る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "その場で崩れ落ちる壁", on: "吹き飛んで散らばる破片" },
  values: [
    "loop 6s",
    "破片 42個",
    "爆発の勢い blastPower 1.00",
    "重力 gravityScale 1.00",
    "跳ね返り 0.42倍で減衰",
  ],
  related: ["explosion-debris", "collision-bounce-balls"],
};
export default meta;
