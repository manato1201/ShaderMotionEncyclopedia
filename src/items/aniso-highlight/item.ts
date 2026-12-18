/* 異方性の鏡面(髪・ヘアライン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aniso-highlight",
  cat: "shader-light",
  kind: "shader",
  order: 40,
  title: "異方性の鏡面(髪・ヘアライン)",
  aka: ["Anisotropic Specular", "Kajiya-Kay", "ヘアラインの金属", "髪のハイライト"],
  summary: "鏡面の強さを法線ではなく「磨きの筋の向き」と光の角度で決める。筋に直交する向きへハイライトが細長く伸び、同心円に磨いた円盤では中心を通る光の帯になる。",
  loop: 8,
  uses: ["product", "game"],
  impressions: ["calm", "bold"],
  compare: { off: "丸いハイライト(N·H)", on: "筋の向きで伸ばす(T·H)" },
  values: ["spec = sin(T,H)^150", "明るさ 1.6", "筋 = 円周の向き (−z, 0, x)", "傾き 45° ± 10° / 8s"],
  related: ["fresnel-rim", "toon-ramp", "wrap-lighting", "matcap-lookup"]
};
export default meta;
