/* スフィアトレーシング(SDFレイマーチング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sphere-tracing",
  cat: "shader-procedural",
  kind: "shader",
  order: 560,
  title: "スフィアトレーシング(SDFレイマーチング)",
  aka: ["Sphere Tracing", "Ray Marching"],
  summary: "距離場で表した形状は、表面までの距離だけ一歩進むスフィアトレーシングで描ける。球とトーラスと箱が溶け合うSDFの彫刻を画面いっぱいに描き、onでは滑らかな表面になり、offの一定刻みの進み方では表面に段々と穴が出る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一定の刻みで進んで表面が荒れる", on: "距離に応じて歩幅が変わり滑らか" },
  values: ["loop 8s", "最大64ステップ", "滑らかな合成 k 0.25〜0.35"],
};
export default meta;
