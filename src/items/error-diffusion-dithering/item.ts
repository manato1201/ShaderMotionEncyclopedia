/* 誤差拡散ディザ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "error-diffusion-dithering",
  cat: "shader-post",
  kind: "shader",
  order: 160,
  title: "誤差拡散ディザ",
  aka: ["Error Diffusion Dithering"],
  summary: "白黒2階調しか使えなくても、二値化で切り捨てた誤差を隣の画素へ回すと、点の密度として中間の濃淡が再現される。夕焼けの湖の階調を額縁の印刷物で比べる。印刷やレトロな画面表現で階調を保つ定番の手法。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "単純な二値化:階調が潰れる", on: "誤差拡散:点の密度で階調" },
  values: ["loop 6s", "320×240・2階調", "誤差配分 7/16・3/16・5/16・1/16"],
};
export default meta;
