/* エッジを残すぼかし(バイラテラルフィルタ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bilateral-edge-preserving-filter",
  cat: "shader-post",
  kind: "shader",
  order: 30,
  title: "エッジを残すぼかし(バイラテラルフィルタ)",
  aka: ["Bilateral Filter"],
  summary: "同じ色の領域内では平均して滑らかにし、色の境目では混ぜないぼかし。デモは粒の粗い風景を左右分割し、太陽・家・木の位置まで完全に同じ構図で、左の処理前と右の処理後(輪郭は締まったまま平坦部の粒だけ消える)を比べる。写真のノイズ除去や肌の質感を整えながら輪郭を守るのに使う。",
  loop: 10,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "輪郭までぼけて滲む", on: "内側だけ滑らかで輪郭は残る" },
  values: ["loop 10s", "9x9近傍", "色差の許容 0.16", "左右分割で処理前/後"],
};
export default meta;
