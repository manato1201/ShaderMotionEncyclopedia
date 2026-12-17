/* レンズフレアのゴースト像 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lens-flare-ghosts",
  cat: "screen",
  kind: "shader",
  order: 2100,
  title: "レンズフレアのゴースト像",
  aka: ["Lens Flare Ghosts"],
  summary: "強い光源はレンズ内部で反射を繰り返し、光源と中心を通る直線上に小さな像の列を作る。デモでは放射状に開く要素として、像の列の考え方をなぞらえる。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "光源だけが見える", on: "直線上に像の列が並ぶ" },
  values: ["loop 10s", "count 53 · freq 9", "cycles 2 / loop · amp 0.41", "#264653 → #e76f51 → #f4a261"],
};
export default meta;
