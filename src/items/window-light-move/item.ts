/* 窓明かりの移動(太陽の向きで影が滑る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "window-light-move",
  cat: "shader-light",
  kind: "shader",
  order: 700,
  title: "窓明かりの移動(太陽の向きで影が滑る)",
  aka: ["Window Light", "日差しの移動"],
  summary: "窓枠の向こうから差す日差しが、太陽の向きの変化で床の上を滑っていく。窓の桟の影が一緒に動くので、光の形そのものが時間の経過を伝える。室内の場面で時刻の移り変わりを示す定番の手。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "太陽の向きは固定", on: "日差しが床を滑る" },
  values: ["太陽の方位 ±38° · 往復 10s", "仰角 42°", "窓開口 2.6 × 2.6 · 縦桟 3 本＋横桟 1 本", "影 2048px"],
  related: ["sun-arc-shadow", "backlight-rise", "volumetric-light-shaft"]
};
export default meta;
