/* 明るい所から現れる出現(輝度キー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "luminance-key-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 200,
  title: "明るい所から現れる出現(輝度キー)",
  aka: ["Luminance Key Reveal"],
  summary: "絵の明るさの順に現れる出現。代表コマでは大きな満月と重なった人物の上半身がシルエットとして読め、顔・金の帯・ランタン・月明かりの地面など明部だけが実体として浮かぶ。月の縁を越えた腕や暗部の脚は闇に消えた中間状態で、輝度しきい値の境界が月の縁として見える。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "全体が一様に現れる", on: "明るい所から順に現れる" },
  values: ["loop 10s", "満月と人物", "輝度のしきい値表示", "暗部は闇に消える"],
};
export default meta;
