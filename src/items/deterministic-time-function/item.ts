/* 時刻の関数として書く決定論的アニメーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "deterministic-time-function",
  cat: "interpolation",
  kind: "motion",
  order: 2580,
  title: "時刻の関数として書く決定論的アニメーション",
  aka: ["Deterministic Time Function"],
  summary: "状態を持たず時刻だけから姿勢を求めると、途中へ飛んでも、逆向きに辿っても同じ絵に戻れる。デモでは位相を前後へ動かしても同じ並びに戻る要素として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "履歴に依存して戻れない", on: "任意の時刻で同じ絵に戻る" },
  values: ["loop 8s", "count 66 · freq 9", "cycles 1 / loop · amp 0.44", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
