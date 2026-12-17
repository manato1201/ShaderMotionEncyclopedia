/* ミー散乱の前方集中 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mie-forward-scattering",
  cat: "optics",
  kind: "shader",
  order: 2190,
  title: "ミー散乱の前方集中",
  aka: ["Mie Scattering"],
  summary: "水滴のような大きな粒子は全波長をほぼ均等に、前方へ強く散らすため雲は白く、太陽の周りが明るい。デモでは光源の前方に明るい暈が広がる様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "均等に散る光", on: "前方に集中する散乱" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
