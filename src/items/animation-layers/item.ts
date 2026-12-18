/* アニメーションレイヤー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "animation-layers",
  cat: "motion-blend",
  kind: "motion",
  order: 40,
  title: "アニメーションレイヤー",
  aka: ["Animation Layers", "レイヤーブレンド", "上半身レイヤー"],
  summary:
    "歩行モーションを土台に、上半身だけ別の動き(手を振る)を重ねる技法。部位ごとに重みを付けて混ぜるので、脚は歩き続けながら腕だけ挨拶できる。重みを滑らかに上げ下げすると出入りも自然になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "soft"],
  compare: { off: "全身が歩行だけの動き", on: "歩きながら上半身で手を振る重ね掛け" },
  values: [
    "loop 6s",
    "歩行 6 周期",
    "上半身レイヤーの重み 0→1→0",
    "重みの出入り 各 0.8s",
    "右腕 手振り 2 回/s",
  ],
  related: ["fk-ik-blend-switch", "linear-blend-skinning"],
};
export default meta;
