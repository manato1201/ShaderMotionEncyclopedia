/* カメラのリコイル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "camera-recoil",
  cat: "motion-camera",
  kind: "motion",
  order: 30,
  title: "カメラのリコイル",
  aka: ["Camera Recoil", "反動", "銃の反動"],
  summary: "発砲の瞬間にカメラが上へ跳ね、減衰しながら元の向きへ戻る動き。銃の反動を視点で受け止めることで、撃った手応えと威力が伝わる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "反動なしで撃つ", on: "発砲ごとに視点が跳ねる" },
  values: ["loop 6s", "発砲 4 回/loop", "跳ね上がり最大 約2.2°", "減衰 exp(−5.5t)", "マズルフラッシュつき"],
  related: ["aim-constraint-up-vector", "hit-stop-freeze-impact", "jump-arc"]
};
export default meta;
