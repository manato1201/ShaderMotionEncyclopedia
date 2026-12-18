/* 布の光沢(逆フレネル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fabric-sheen",
  cat: "shader-surface",
  kind: "shader",
  order: 120,
  title: "布の光沢(逆フレネル)",
  aka: ["Fabric Sheen", "ベルベット", "けば"],
  summary: "ベルベットのような布は、繊維の毛羽が縁で光を散らすため、輪郭ほど白っぽく光る。視線に垂直に近い所ほど明るくする逆フレネルで、その質感が出る。",
  loop: 6,
  uses: ["product", "film", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "拡散だけ", on: "縁ほど白っぽく光る" },
  values: ["sheen 指数 2.5", "sheen の強さ 0.9", "拡散の回り込み 0.5", "loop 6s"],
  related: ["fresnel-rim", "iridescent-film", "wet-surface"]
};
export default meta;
