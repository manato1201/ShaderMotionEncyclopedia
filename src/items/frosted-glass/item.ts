/* すりガラス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frosted-glass",
  cat: "shader-surface",
  kind: "shader",
  order: 130,
  title: "すりガラス",
  aka: ["Frosted Glass", "すりガラス", "磨りガラス"],
  summary: "表面の微細な凹凸が光を散らすため、向こう側の形は色の塊としてだけ透けて見える。ぼかしの幅はガラスからの距離で広がる。粒状のノイズと斜めから見たときの白い照りを足すと、浴室や間仕切りのガラスらしくなる。",
  loop: 6,
  uses: ["product", "film", "game"],
  impressions: ["calm", "soft"],
  compare: { off: "透明ガラス、向こうがはっきり見える", on: "形が溶け、色だけが透ける" },
  values: ["loop 6s", "ぼかし幅 0.06(UV)", "粒ノイズ 360×220", "照り フレネル指数 3", "向こうの人影が横切る"],
  related: ["refraction-glass", "clearcoat-layer", "depth-fog"]
};
export default meta;
