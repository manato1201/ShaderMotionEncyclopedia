/* 溶ける蝋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "melting-wax",
  cat: "shader-vfx",
  kind: "shader",
  order: 140,
  title: "溶ける蝋",
  aka: ["Melting Wax", "蝋の溶解", "キャンドルの垂れ"],
  summary:
    "炎の熱で蝋の上端が溶け、垂れ筋が側面を伝って固まり、受け皿に蝋の池が広がる。溶け進む前線と垂れの長さを時間で進め、炎の揺らぎと合わせるとキャンドルの溶解になる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "固いままの蝋", on: "垂れて池が広がる蝋" },
  values: [
    "loop 8s",
    "溶解 amount 0→1→0",
    "垂れ筋 14 本",
    "池の半径 0.30→0.64",
    "炎の揺らぎ 3 周期/loop",
  ],
};
export default meta;
