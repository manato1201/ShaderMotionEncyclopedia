/* 符号付き距離マスク(等距離の縁) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-mask-signed-distance",
  cat: "shader-procedural",
  kind: "shader",
  order: 470,
  title: "符号付き距離マスク(等距離の縁)",
  aka: ["Signed Distance Field Mask"],
  summary: "距離が分かれば、境界から一定の距離にある帯だけを光らせたり、マスク全体を均一に太らせたりできる。閾値だけのマスクでは得られない、形に沿った均一な縁が作れる。デモでは形の輪郭に沿って等しい幅で光る帯と、距離で色が変わる板として見せる。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "閾値だけの切り抜き", on: "距離で制御する縁" },
  values: ["loop 6s", "count 42 · freq 9", "cycles 3 / loop · amp 0.24", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
