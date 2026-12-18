/* 攻撃コンボ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "attack-combo",
  cat: "motion-character",
  kind: "motion",
  order: 20,
  title: "攻撃コンボ",
  aka: ["Attack Combo", "コンボ", "連撃"],
  summary: "攻撃を途切れなくつなぐ連撃は、斬撃の向きと高さを変えながら、予備動作を短く、振り抜きを速くすることで勢いを作る。最後の一撃だけ大きく振りかぶって叩き込むと、緩急のあるコンボになる。斬撃の軌跡と相手ののけぞりが当たった感触を伝える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "brisk", "tense"],
  compare: { off: "同じ斬撃の繰り返し", on: "向きの変わる 3 段コンボ" },
  values: ["loop 6s · 3 段", "1 段目 横薙ぎ · 2 段目 逆薙ぎ", "3 段目 振りかぶって叩き込み", "振り抜き 0.17s", "軌跡の減衰 0.14s"],
  related: ["trail-ribbon", "squash-stretch", "hold-pose-timing"]
};
export default meta;
