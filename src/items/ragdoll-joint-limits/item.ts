/* ラグドール(関節の可動域で止まる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ragdoll-joint-limits",
  cat: "motion-physics",
  kind: "motion",
  order: 240,
  title: "ラグドール(関節の可動域で止まる)",
  aka: ["Ragdoll", "関節制限"],
  summary: "倒れる人形の関節が可動域の端で止まると、腕や脚が逆向きに折れる不自然な姿勢を防げる。台から段差を越えてマットへ落ち、転がって静止する人形の全身で、onでは肘が制限の範囲内で止まり、offでは肘が逆向きに折れて崩れる(膝はどちらも制限内)。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["tense", "explanatory"],
  compare: { off: "関節が逆向きに折れる", on: "可動域の端で止まる" },
  values: ["loop 10s", "肘 -140°〜0° · 膝 0°〜130°", "落下→転がり→静止"],
};
export default meta;
