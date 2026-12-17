/* デュアルクォータニオンスキニング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dual-quaternion-skinning",
  cat: "deform",
  kind: "shader",
  order: 2020,
  title: "デュアルクォータニオンスキニング",
  aka: ["Dual Quaternion Skinning"],
  summary: "回転と平行移動をデュアルクォータニオンで表してブレンドし、剛体変換として補間して断面の潰れを抑える。デモでは関節をねじっても断面の太さが保たれる様子として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "行列平均で潰れる断面", on: "太さを保つ断面" },
  values: ["loop 10s", "count 44 · freq 7", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
