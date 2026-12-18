/* ジェル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "gel-jelly",
  cat: "shader-vfx",
  kind: "shader",
  order: 110,
  title: "ジェル",
  aka: ["Gel", "Jelly", "ゼリー"],
  summary: "半透明でぷるぷると揺れるジェルの塊。頂点を上下に潰して横に膨らませる体積保存っぽい揺れと、縁だけ明るいフレネルと内部の泡を重ねると、柔らかくて水っぽい質感になる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["soft", "dreamy"],
  compare: { off: "硬く不透明な塊", on: "半透明でぷるぷる揺れるジェル" },
  values: ["loop 6s", "揺れ 3回/loop · 強さ 1.0", "不透明度 0.82", "フレネル指数 2"],
  related: ["jelly-wobble", "particle-bubbles"],
};
export default meta;
