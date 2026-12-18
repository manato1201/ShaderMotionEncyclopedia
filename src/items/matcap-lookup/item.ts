/* マットキャップ(視線の法線で色を引く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "matcap-lookup",
  cat: "shader-surface",
  kind: "shader",
  order: 200,
  title: "マットキャップ(視線の法線で色を引く)",
  aka: ["MatCap", "Material Capture", "Lit Sphere", "スフィアマップ"],
  summary: "光と映り込みを焼き込んだ球の絵を 1 枚用意し、視点空間の法線の xy をその絵の座標にして色を取る。光の計算をしないので軽く、どんな形にも同じ質感が乗るが、光はいつもカメラに付いてくる。",
  loop: 8,
  uses: ["product", "ui", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "拡散だけ", on: "マットキャップ" },
  values: ["uv = n.xy × 0.495 + 0.5", "球の絵 256 × 256(計算で生成)", "視線の補正 1.0", "カメラの回り込み ±16° · 8s"],
  related: ["fresnel-rim", "triplanar-mapping", "aniso-highlight"]
};
export default meta;
