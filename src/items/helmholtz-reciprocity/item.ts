/* ヘルムホルツの相反性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "helmholtz-reciprocity",
  cat: "lighting",
  kind: "shader",
  order: 2280,
  title: "ヘルムホルツの相反性",
  aka: ["Helmholtz Reciprocity"],
  summary: "光の経路を逆にたどっても反射の強さは変わらないため、BRDFは入出射の入れ替えに対称でなければならない。デモでは二方向の光の帯が同じ明るさになる様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "方向で明るさが違う反射", on: "入れ替えても同じ明るさ" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
