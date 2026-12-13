/* サインのプラズマ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "plasma-sine",
  cat: "procedural",
  kind: "shader",
  order: 130,
  title: "サインのプラズマ",
  aka: ["Plasma", "プラズマ模様"],
  summary: "座標と時間で決まる複数の sin の値を足し合わせ、その合計を色の表で引いて模様にする。sin の山と谷が重なる所で色が寄り合い、液体のようにうねる模様になる。",
  loop: 6,
  uses: ["ui", "film", "game"],
  impressions: ["dreamy", "bold"],
  compare: { off: "単色", on: "複数の sin を足した模様" },
  values: ["loop 6s", "sin 3 本の和", "scale 3.0", "色の表 cos 周期"],
  related: ["hex-grid", "dissolve"],
};
export default meta;
