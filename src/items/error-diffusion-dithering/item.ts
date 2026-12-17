/* 誤差拡散ディザ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "error-diffusion-dithering",
  cat: "screen",
  kind: "shader",
  order: 2230,
  title: "誤差拡散ディザ",
  aka: ["Error Diffusion Dithering"],
  summary: "二値化で切り捨てた分を隣へ回すと、点の密度として中間の階調が再現される。デモでは勾配の板として、階調が点の密度の変化に置き換わる考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "二値化で階調が潰れる", on: "点密度で階調が戻る" },
  values: ["loop 6s", "count 62 · freq 9", "cycles 3 / loop · amp 0.52", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
