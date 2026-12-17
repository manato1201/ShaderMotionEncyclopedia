/* デュアルコンタリング(鋭い特徴の保持) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dual-contouring-sharp-features",
  cat: "geometryproc",
  kind: "shader",
  order: 2180,
  title: "デュアルコンタリング(鋭い特徴の保持)",
  aka: ["Dual Contouring"],
  summary: "符号の変わるセルごとに等値面との交点と法線から二次誤差を最小にする頂点を1つ置き、鋭い稜線や角を再現する。デモでは丸まってしまうはずの角が、セル内の頂点配置で鋭く立つ様子として見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "角の丸まった抽出面", on: "稜線と角を保った抽出面" },
  values: ["loop 6s", "count 55 · freq 6", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
