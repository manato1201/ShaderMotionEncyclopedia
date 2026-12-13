/* 磁石への引き寄せ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "magnet-attract-vertex",
  cat: "deform",
  kind: "shader",
  order: 1140,
  title: "磁石への引き寄せ",
  aka: ["Magnet Attract", "引き寄せ", "マグネット"],
  summary: "球の頂点を、磁石に近い側ほど強く磁石の位置へ引く変形。近い側が尖って伸び、遠い側はほぼ元のままなので、見えない力に引かれている感じが形から伝わる。",
  loop: 6,
  uses: ["game", "ui", "film"],
  impressions: ["tense", "brisk"],
  compare: { off: "引かれず球のまま", on: "磁石側が尖って伸びる" },
  values: ["引き = 0.55a · w²(w は磁石側の重み)", "磁石は球の中心から 1.6 先", "a は 6s で 0→1→0", "球 半径 0.7"],
  related: ["lattice-ffd", "balloon-pinch", "vortex-twirl"],
};
export default meta;
