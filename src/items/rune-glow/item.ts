/* ルーン文字の発光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rune-glow",
  cat: "shader-sf",
  kind: "shader",
  order: 290,
  title: "ルーン文字の発光",
  aka: ["Rune Glow", "ルーン", "魔法文字"],
  summary:
    "石碑に刻まれたルーン文字が、青白い光を放ちながら波のように順に明滅する。字形は線分の距離関数(SDF)で描き、刻みの溝の芯だけを光らせると、石の中から光が漏れる魔法の文字に見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "刻みだけの石碑", on: "光るルーン文字" },
  values: [
    "loop 6s",
    "文字 4×5=20 · 字形 8 種",
    "glow 1.20",
    "光の波 1 周期/loop · 脈動 4 周期",
  ],
  related: ["hologram-scan", "dissolve", "edge-glow-dissolve"],
};
export default meta;
