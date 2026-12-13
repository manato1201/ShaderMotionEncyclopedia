/* 放射ワイプ(角度で扇形に開く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radial-wipe-mask",
  cat: "reveal",
  kind: "shader",
  order: 1010,
  title: "放射ワイプ(角度で扇形に開く)",
  aka: ["Radial Wipe", "扇形ワイプ", "時計回り出現"],
  summary: "中心からの角度を出現の順番にし、扇形の境界を回して円盤を開いていく。境界の線だけを光らせると、時計の針が形をなぞって現れさせるように読める。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "透明度で一様に出す", on: "角度の順に扇形に開く" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "開始角 90°(真上)", "edge 0.08 · glow 4", "扇の向きは時計回り"],
  related: ["spiral-wipe", "zoom-reveal-mask", "checker-wipe", "iris-wipe"],
};
export default meta;
