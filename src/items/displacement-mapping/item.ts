/* ディスプレイスメントマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "displacement-mapping",
  cat: "shader-light",
  kind: "shader",
  order: 220,
  title: "ディスプレイスメントマッピング",
  aka: ["Displacement Mapping", "頂点変位", "ハイトマップ"],
  summary: "高さマップの値で頂点そのものを押し出して地形や凹凸を作る手法。法線だけを騙すバンプと違い、輪郭のシルエットまで変わるので、山の稜線や石壁の凹凸が本物らしくなる。細かい分割が前提。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "平らな板に色だけの模様", on: "頂点が押し出された地形" },
  values: ["loop 8s", "高さ 0.55", "分割 160×160", "稜線 fbm 4オクターブ"],
  related: ["noise-displacement", "sdf-noise-displacement"],
};
export default meta;
