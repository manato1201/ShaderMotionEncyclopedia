/* 形を弧に沿って曲げる（ドメインベンド） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-bend-domain",
  cat: "shader-procedural",
  kind: "shader",
  order: 450,
  title: "形を弧に沿って曲げる（ドメインベンド）",
  aka: ["SDF Bend Domain"],
  summary: "まっすぐな橋や道路、文字の列を、座標ごと弧に沿って曲げると断面を保ったまま全体がしなる。頂点を一つずつ動かすのではなく、空間の方を曲げる考え方。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "まっすぐな橋", on: "弧に沿って曲がる橋" },
  values: ["橋の長さ 6m", "曲げ角 最大 95°", "街灯 5 本も一緒に曲がる"],
};
export default meta;
