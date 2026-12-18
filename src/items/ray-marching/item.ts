/* レイマーチング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ray-marching",
  cat: "shader-procedural",
  kind: "shader",
  order: 410,
  title: "レイマーチング",
  aka: ["Ray Marching", "SDF", "距離関数", "スフィアトレーシング"],
  summary:
    "距離関数で形を表し、光線を少しずつ進めて面に当てる描き方。球・箱・輪と小球が滑らかに溶け合った立体が影を持って回り、手前のカメラから表面へ進む光線の刻みが面に近づくほど小さくなって到達点で光る。メッシュなしで有機的な形が作れる。",
  loop: 10,
  uses: ["film", "game", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "影のない平たい形", on: "影のある立体" },
  values: [
    "loop 10s",
    "歩数 stepCount 48",
    "影の柔らかさ shadowSoft 0.60",
    "形 球+箱+輪+小球の滑らかな合体",
    "床 市松模様",
    "刻みの球 6つ(面へ近づくほど小さい)",
  ],
  related: ["sdf-mask-signed-distance", "voronoi-cells"],
};
export default meta;
