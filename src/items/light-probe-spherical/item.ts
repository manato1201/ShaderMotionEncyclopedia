/* 球面調和のライトプローブ(SH) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-probe-spherical",
  cat: "lighting",
  kind: "shader",
  order: 1130,
  title: "球面調和のライトプローブ(SH)",
  aka: ["Spherical Harmonics", "SH", "ライトプローブ"],
  summary: "周囲の光を球面調和関数の 9 係数に圧縮し、法線の向きから環境の明るさと色を復元する。ぼんやりした環境光を安く持ち運べるが、鋭いハイライトや方向の細部は残らない。",
  loop: 10,
  uses: ["game", "film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "平行光の拡散だけ", on: "SH 9 係数の環境光" },
  values: ["係数 9 × RGB = 27 数", "2 次まで(L2)", "2 次の重み 1.0", "環境の回転 10s / 1 周"],
  related: ["ibl-environment-map", "matcap-lookup", "lambert-diffuse"],
};
export default meta;
