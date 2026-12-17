/* 誤差拡散ディザ(フロイド・スタインバーグ法) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "floyd-steinberg-error-diffusion",
  cat: "procedural",
  kind: "shader",
  order: 2120,
  title: "誤差拡散ディザ(フロイド・スタインバーグ法)",
  aka: ["Floyd-Steinberg Dithering"],
  summary: "中間の濃淡が点の密度として現れ、輪郭付近では誤差の流れが模様を作る。デモでは誤差を配って濃淡を保つ二値化として見せ、段階の粗い二値化との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "段階の粗い二値化", on: "誤差を配って濃淡を保つ二値化" },
  values: ["loop 5s", "count 93 · freq 16", "cycles 4 / loop · amp 0.54", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
