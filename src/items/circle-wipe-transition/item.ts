/* 円ワイプ(円が広がって入れ替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "circle-wipe-transition",
  cat: "transition",
  kind: "motion",
  order: 1030,
  title: "円ワイプ(円が広がって入れ替わる)",
  aka: ["Circle Wipe", "円形ワイプ"],
  summary: "次の場面が円の内側から広がり、前の場面を押しのけるように入れ替わるつなぎ方。中心に置いた主役から視線を離さずに場面を運べる、古典的で読みやすい形。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "円の内側から次の場面を広げる" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "半径 = pe × 1.95(aspect 1.6 で角まで届く)",
    "中心は画面中央やや上(NDC 0, 0.1)",
    "縁に細い発光線、ease inOutCubic",
  ],
  related: ["diamond-wipe-transition", "clock-wipe-transition", "iris-wipe"],
};
export default meta;
