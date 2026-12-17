/* ミー散乱のサイズパラメータ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mie-size-parameter-scattering",
  cat: "volumetrics",
  kind: "shader",
  order: 2070,
  title: "ミー散乱のサイズパラメータ",
  aka: ["Mie Scattering"],
  summary: "ミー散乱はサイズパラメータが1程度以上の粒子による散乱で、前方への強いピークと波長依存の弱さが特徴である。デモでは粒子径を変えたときの前方ピークの鋭さとして見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "粒子径によらず同じ分布", on: "大きいほど前方ピークが鋭い" },
  values: ["loop 10s", "count 79 · freq 16", "cycles 2 / loop · amp 0.18", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
