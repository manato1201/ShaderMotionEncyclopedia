/* アディティブアニメーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "additive-animation",
  cat: "motion-blend",
  kind: "motion",
  order: 10,
  title: "アディティブアニメーション",
  aka: ["Additive Animation", "加算アニメーション", "レイヤー"],
  summary: "基本の歩行に、差分だけを記録した別の動きを重み付きで足す技法。歩きながら手を振る、歩きながら身をかがめる、といった合成を少ない素材で作れる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "歩行だけ", on: "歩行に手振りと体の傾きを足す" },
  values: ["loop 4s", "歩行 2 cycles/loop", "加算の重み 0 → 1 → 0", "差分 = 目標姿勢 − 基準姿勢", "足し算で合成"],
  related: ["walk-cycle-bob", "blendshape-wrinkle", "aim-constraint-up-vector"]
};
export default meta;
