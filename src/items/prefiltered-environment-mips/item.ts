/* 粗さ別ミップの環境プリフィルタ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "prefiltered-environment-mips",
  cat: "lighting",
  kind: "shader",
  order: 2250,
  title: "粗さ別ミップの環境プリフィルタ",
  aka: ["Prefiltered Environment Mips"],
  summary: "粗い面は環境を広く平均するため、事前にぼかした段を用意して粗さで選ぶと正しいぼけが得られる。デモでは球の反射像のぼけ具合として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "粗くても鋭い反射像", on: "粗さでぼける反射像" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
