/* ソナースキャン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sonar-scan",
  cat: "shader-sf",
  kind: "shader",
  order: 1230,
  title: "ソナースキャン",
  aka: ["Sonar", "音響探知", "掃引表示"],
  summary: "円形の探知画面で、回転する掃引の扇が通った所だけ地形と目標が光って残り、次に掃引が来るまでゆっくり消えていく。光の残り方(残光)が、探知の鮮度をそのまま表す。",
  loop: 8,
  uses: ["game", "film", "ui"],
  impressions: ["tense", "immersive", "explanatory"],
  compare: { off: "地形だけの暗い画面", on: "掃引と残光で探知する" },
  values: ["掃引 8s / 1 周", "残光の減衰 exp(-3.2·年齢)", "距離の輪 5 本", "目標 4 つ"],
  related: ["hologram-scan", "ring-wave", "radial-ripple"],
};
export default meta;
