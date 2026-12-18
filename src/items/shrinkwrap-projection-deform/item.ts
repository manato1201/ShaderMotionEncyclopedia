/* 凹凸に吸着するシート — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shrinkwrap-projection-deform",
  cat: "shader-procedural",
  kind: "shader",
  order: 510,
  title: "凹凸に吸着するシート",
  aka: ["Shrinkwrap Projection"],
  summary: "シートの各頂点を地形の表面へ投影すると、布が丘の斜面へ張り付いて形を写し取る。地形に沿わせる配置やシュリンクラップ変形に使う。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "平らなシートが丘に食い込む", on: "地形の凹凸へ吸着する" },
  values: ["loop 6s", "シート 72×48 分割", "隙間 0.045"],
};
export default meta;
