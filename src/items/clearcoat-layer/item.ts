/* クリアコート層(下地の上に薄い艶) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "clearcoat-layer",
  cat: "surface",
  kind: "shader",
  order: 1000,
  title: "クリアコート層(下地の上に薄い艶)",
  aka: ["Clearcoat", "クリア層", "車の塗装"],
  summary: "粗い下地の上に、屈折率の決まった薄い透明層を重ねて鏡面反射だけをもう一度計算する。下地の色はマットなまま、表面を滑る鋭いハイライトだけが別に動く。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "一層だけ(粗さ0.35)", on: "下地0.55+クリアコート" },
  values: ["coat 1.0", "coat roughness 0.08", "下地 roughness 0.55(比較off 0.35)", "coat F0 0.04", "回転 8s / 1周"],
  related: ["dielectric-f0", "metalness-roughness-map", "fresnel-rim"],
};
export default meta;
