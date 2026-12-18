/* 渦のねじり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vortex-twirl",
  cat: "shader-sf",
  kind: "shader",
  order: 330,
  title: "渦のねじり",
  aka: ["Vortex Twirl", "渦巻き", "ねじり込み"],
  summary: "板の頂点を、中心からの距離で回転角を変えながらねじり込む変形。中心ほど大きく回り縁では弱まるので、渦に巻き込まれるような流れが一枚の板で表せる。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "bold"],
  compare: { off: "板全体が回るだけ", on: "中心ほど大きくねじれる渦" },
  values: ["回転角 = 1.6a · exp(−1.1r)", "中心の持ち上がり 最大 0.22", "a = sin(2πt/6)", "板 2.4 × 2.4 · 72 分割"],
  related: ["twist-deform", "magnet-attract-vertex", "sine-ripple-vertex"]
};
export default meta;
