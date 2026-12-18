/* パリィとガード — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parry-guard",
  cat: "motion-character",
  kind: "motion",
  order: 230,
  title: "パリィとガード",
  aka: ["Parry", "Guard", "弾き", "受け流し"],
  summary:
    "敵の斬撃を盾で弾くパリィと、受け止めてよろけるガードの違い。接触の瞬間に火花が散り、弾かれた敵がのけぞるのがパリィ、押し込まれて後退するのがガード。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "受け止めてよろけるガード", on: "弾いて火花が散るパリィ" },
  values: [
    "loop 4s",
    "接触 ph 0.50(2.0s)",
    "予備動作 1.4s · 斬撃 0.6s",
    "火花 sparkAmt 1.00",
    "のけぞり recoilAmt 1.00",
  ],
  related: ["walk-cycle-bob", "particle-sparks"],
};
export default meta;
