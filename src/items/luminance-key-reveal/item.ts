/* 明るい所から現れる出現(輝度キー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "luminance-key-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 200,
  title: "明るい所から現れる出現(輝度キー)",
  aka: ["Luminance Key Reveal"],
  summary: "絵の明るさの順に現れる出現。月夜の湖の絵で、月、灯籠と水面の反射、雲と山、松と葦の影の順に浮かぶ。代表コマでは月と灯籠と月の道が現れ、暗い手前はまだ闇の中にある。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "全体が一様に現れる", on: "明るい所から順に現れる" },
  values: ["loop 10s", "月夜の湖", "輝度のしきい値表示", "暗部は最後に出る"],
};
export default meta;
