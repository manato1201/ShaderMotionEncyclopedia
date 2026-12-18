/* 葉の透過光と AO — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "leaf-translucency-ao",
  cat: "shader-light",
  kind: "shader",
  order: 1080,
  title: "葉の透過光と AO",
  aka: ["Leaf Translucency", "透過光", "Backlight Leaves", "Foliage AO"],
  summary:
    "逆光で葉が透けて光る表現。光の向きと視線の関係から透過量を決め、葉の薄い縁ほど明るく、根元と重なりは AO で落とす。森の逆光の要。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "soft", "dreamy"],
  compare: { off: "逆光で黒いシルエット", on: "葉が透けて緑に光る" },
  values: [
    "loop 6s",
    "透過 translucency 1.2",
    "AO 0.7",
    "葉 340 枚インスタンス",
  ],
  related: ["leaf-wind-flutter", "thin-translucency", "fake-subsurface", "alpha-test-cutout"],
};
export default meta;
