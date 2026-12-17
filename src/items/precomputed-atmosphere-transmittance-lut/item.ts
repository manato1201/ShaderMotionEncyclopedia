/* 大気透過率の事前計算LUT — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "precomputed-atmosphere-transmittance-lut",
  cat: "volumetrics",
  kind: "shader",
  order: 2200,
  title: "大気透過率の事前計算LUT",
  aka: ["Precomputed Atmospheric Scattering"],
  summary: "大気散乱は光路の積分が重いため、高度と天頂角などを軸にした透過率の表を事前に作り、実行時は補間参照して散乱の計算と組み合わせる。デモでは表の格子から透過率が引かれる様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "毎回積分して重い", on: "表の参照で透過率が決まる" },
  values: ["loop 6s", "count 81 · freq 13", "cycles 3 / loop · amp 0.36", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
