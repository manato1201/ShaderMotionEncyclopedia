/* 風の筋(障害物を避けて流れる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wind-streaks",
  cat: "shader-weather",
  kind: "shader",
  order: 440,
  title: "風の筋(障害物を避けて流れる)",
  aka: ["Wind Streaks", "風の流れ", "障害物まわりの流れ"],
  summary: "風の流れは、障害物の近くで押しのけられて曲がり、離れると元の向きに戻る。筋を障害物から放射状に押し出す量で曲げると、空気の回り込みが読める。",
  loop: 8,
  uses: ["diagram", "film", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "障害物を突き抜ける直線", on: "障害物を避けて曲がる筋" },
  values: ["筋 500 本 · 長さ 0.34m", "球 半径 0.62m · 押し出し最大 0.9m", "横断 5.2m / 8s", "差し色 teal #3fd8c7"],
  related: ["flow-field-lines", "particle-rain", "particle-leaves", "magnetic-field-lines"]
};
export default meta;
