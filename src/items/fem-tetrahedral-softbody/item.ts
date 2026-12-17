/* 有限要素法の四面体ソフトボディ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fem-tetrahedral-softbody",
  cat: "deform",
  kind: "shader",
  order: 2160,
  title: "有限要素法の四面体ソフトボディ",
  aka: ["FEM Soft Body"],
  summary: "立体を四面体に分割し、ひずみエネルギーから内力を計算して、体積と形の復元を物理的に解く。デモでは押し潰された立体が、内部の力で元の形へ戻っていく様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "押し潰された立体", on: "復元する立体" },
  values: ["loop 8s", "count 62 · freq 7", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
