/* 球面収差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spherical-aberration-lens",
  cat: "optics",
  kind: "shader",
  order: 2250,
  title: "球面収差",
  aka: ["Spherical Aberration"],
  summary: "レンズの縁を通る光は中心を通る光より強く曲がるため、焦点が一点に集まらない。デモでは光線の集まる位置がばらつく様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一点に集まる光線", on: "焦点がばらつく光線" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
