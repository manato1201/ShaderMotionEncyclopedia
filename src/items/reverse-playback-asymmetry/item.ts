/* 逆再生で滝が逆流する — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reverse-playback-asymmetry",
  cat: "motion-special",
  kind: "motion",
  order: 130,
  title: "逆再生で滝が逆流する",
  aka: ["Reverse Playback"],
  summary: "逆再生では落下が上昇に、拡散が収束に変わり、因果の向きが逆転して見える。不可逆な動きほど逆再生の違和感が強く、演出として効く。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "通常再生で水が落ちる", on: "逆再生で水が岩壁を登る" },
  values: ["loop 8s", "時間倍率 ±1.0x", "滝と滝壺・水滴の軌跡"],
};
export default meta;
