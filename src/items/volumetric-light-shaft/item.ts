/* 光の柱と塵(体積光の筋) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "volumetric-light-shaft",
  cat: "shader-light",
  kind: "shader",
  order: 690,
  title: "光の柱と塵(体積光の筋)",
  aka: ["Volumetric Shaft", "光芒", "ゴッドレイ"],
  summary: "窓や隙間から差す光が、空気中の塵に当たって柱として見える。柱そのものを半透明で描き、中の塵を漂わせると、光が空間を満たしている感じが出る。柱の傾きがゆっくり変わると時刻の移りも伝わる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "床の光だまりだけ", on: "光の柱と塵が見える" },
  values: ["柱の傾き ±約19° · 往復 8s", "円錐の不透明度 0.13", "塵 180 個", "スポット半角 16°"],
  related: ["window-light-move", "sweeping-searchlight", "gobo-pattern-light"]
};
export default meta;
