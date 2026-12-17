/* 異方性フィルタリングとフットプリント — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anisotropic-footprint-filtering",
  cat: "sampling",
  kind: "shader",
  order: 2230,
  title: "異方性フィルタリングとフットプリント",
  aka: ["Anisotropic Filtering"],
  summary: "斜めの床では画素の footprint が細長く伸びるので、その長軸に沿って拾うと遠くの模様が潰れない。デモでは格子模様の板として、長軸に沿って拾う考え方をなぞらえる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "奥の模様が潰れてぼける", on: "長軸に沿って拾い細部が残る" },
  values: ["loop 6s", "count 62 · freq 9", "cycles 3 / loop · amp 0.52", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
