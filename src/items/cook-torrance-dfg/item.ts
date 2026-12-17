/* クック・トランスのDFG分解 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cook-torrance-dfg",
  cat: "lighting",
  kind: "shader",
  order: 2010,
  title: "クック・トランスのDFG分解",
  aka: ["Cook-Torrance BRDF"],
  summary: "表面を微小な鏡の集まりとみなし、向きの分布・反射率・遮蔽を掛け合わせて鏡面反射を作る。デモでは球面のハイライトが三要素の積として形作られる様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "要素を欠いた一様な艶", on: "分布・反射率・遮蔽で決まる艶" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
