/* 平面反射(床に映る天井の光) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planar-reflection",
  cat: "shader-light",
  kind: "shader",
  order: 480,
  title: "平面反射(床に映る天井の光)",
  aka: ["Planar Reflection", "Mirror Floor", "鏡面床"],
  summary: "床の各点で視線を反射させ、映るはずの天井の絵を引いてくる。反射の向きが正確なので、光の帯が床の上でまっすぐ伸びて見える。",
  loop: 8,
  uses: ["product", "film", "game"],
  impressions: ["immersive", "calm"],
  compare: { off: "拡散だけの床", on: "平面反射を足す" },
  values: ["reflection 0.85", "さざ波 0.004", "映す平面 y=2.3(天井)"],
  related: ["cubemap-reflection", "refraction-glass", "contact-shadow-cue"]
};
export default meta;
