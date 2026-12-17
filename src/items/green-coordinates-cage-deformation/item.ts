/* グリーン座標ケージ変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "green-coordinates-cage-deformation",
  cat: "deform",
  kind: "shader",
  order: 2100,
  title: "グリーン座標ケージ変形",
  aka: ["Green Coordinates"],
  summary: "閉じたケージの面の法線方向の変位も取り込む座標系で、内部の形を体積感を保って変形する。デモではケージを潰すと、内部の形も体積の崩れを抑えながらついてくる様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "変形前のケージと内部形状", on: "ケージに追従する内部形状" },
  values: ["loop 6s", "count 20 · freq 15", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
