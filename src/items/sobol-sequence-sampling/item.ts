/* ソボル列の標本 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sobol-sequence-sampling",
  cat: "sampling",
  kind: "shader",
  order: 2150,
  title: "ソボル列の標本",
  aka: ["Sobol Sequence"],
  summary: "点を増やすたびに空間がきれいに二分されていき、基本区間ごとの点数が揃う。デモでは点群の散らばりとして、区画へ均等に分配される考え方をなぞらえる。",
  loop: 10,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "点数が区画ごとにばらつく", on: "区画ごとの点数が揃う" },
  values: ["loop 10s", "count 38 · freq 8", "cycles 3 / loop · amp 0.36", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;
