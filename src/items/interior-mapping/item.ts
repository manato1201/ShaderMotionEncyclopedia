/* インテリアマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "interior-mapping",
  cat: "shader-surface",
  kind: "shader",
  order: 1110,
  title: "インテリアマッピング",
  aka: ["Interior Mapping", "室内マッピング", "Fake Interior"],
  summary:
    "窓の奥に部屋があるように見せる技法。窓の面から視線を箱の内側に飛ばし、奥の壁・床・天井のどれに当たるかで色を決める。視点を動かすと本物の奥行きのようにずれる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "平らに光る窓", on: "奥行きのある部屋が見える" },
  values: [
    "loop 6s",
    "部屋の奥行き 0.9m",
    "点灯率 65%",
    "窓 6×4 + 側面 3×4",
  ],
  related: ["parallax-occlusion", "parallax-mapping", "baked-lightmap-uv", "decal-projection"],
};
export default meta;
