/* 砂嵐 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sandstorm",
  cat: "shader-weather",
  kind: "shader",
  order: 320,
  title: "砂嵐",
  aka: ["Sandstorm", "砂塵", "ダストストーム"],
  summary:
    "砂漠で風が砂を巻き上げ、横殴りの砂の筋と視界を奪う砂の壁が吹き抜ける。インスタンスの砂粒を風速で流し、fbm の半透明な壁と砂色の霧を重ねると、突風のうねりまで見える砂嵐になる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["tense", "immersive"],
  compare: { off: "晴れた砂漠", on: "横殴りの砂嵐" },
  values: [
    "loop 8s",
    "風速 3.5 · 幅 14 を 2 周",
    "砂の筋 2200 本",
    "突風 2 周期/loop · density 0.80",
  ],
  related: ["particle-snowfall", "depth-fog", "curl-particles"],
};
export default meta;
