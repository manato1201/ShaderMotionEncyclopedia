/* ディゾルブ(ノイズで溶けて消える) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dissolve",
  cat: "shader-sf",
  kind: "shader",
  order: 50,
  title: "ディゾルブ(ノイズで溶けて消える)",
  aka: ["Dissolve", "燃えて消える", "ノイズ消去"],
  summary: "物体の表面にノイズの値を割り当て、しきい値より小さい所から画素を捨てていく。捨てる境目のすぐ外側だけを光らせると、縁が燃えながら形がほどけていくように見える。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["dreamy", "tense"],
  compare: { off: "透明度で一様に消す", on: "ノイズで溶かす" },
  values: [
    "progress 0 → 1 → 0 / 6s",
    "溶ける 2.0s · 戻る 1.8s",
    "edge 0.08",
    "fBm 4 オクターブ · scale 2.4",
    "ease smoothstep",
  ],
  related: ["fresnel-rim", "plane-wipe", "height-grow", "hologram-scan"]
};
export default meta;
