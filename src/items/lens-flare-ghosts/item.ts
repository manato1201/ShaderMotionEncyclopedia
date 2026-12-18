/* レンズフレアのゴースト像列 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lens-flare-ghosts",
  cat: "shader-light",
  kind: "shader",
  order: 350,
  title: "レンズフレアのゴースト像列",
  aka: ["Lens Flare Ghosts"],
  summary: "強い光源はレンズ内部で反射を繰り返し、光源と画面中心を結ぶ直線上に絞り形の小さな像の列を作る。デモは夕日の太陽が動くと像の列も連動する。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "太陽だけが見える", on: "直線上にゴースト像の列" },
  values: ["loop 10s", "ゴースト像 7 個", "中心を通る直線上"],
};
export default meta;
