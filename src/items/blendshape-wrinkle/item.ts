/* ブレンドシェイプのしわ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blendshape-wrinkle",
  cat: "motion-blend",
  kind: "motion",
  order: 80,
  title: "ブレンドシェイプのしわ",
  aka: ["Blendshape", "モーフ", "表情のしわ"],
  summary: "元の形と、しわを刻んだ目標の形の間を重みで補間するブレンドシェイプの考え方を、額の溝の深さで示す。重みを上げると眉の上の横じわが深くなり、表情の強さを数値で調整できる。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["tense", "explanatory"],
  compare: { off: "重み 0 の滑らかな顔", on: "重みで額のしわが深くなる" },
  values: ["溝の係数 0.09 · 重み a(マスクで割引)", "a は 6s で 0→1→0", "しわは額の帯 y 0.1〜0.45", "球 半径 0.85 · 72 × 52 分割"],
  related: ["jelly-wobble", "breathing-scale", "noise-displacement"]
};
export default meta;
