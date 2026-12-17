/* スライス重ねによる体積描画 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slice-proxy-volume-rendering",
  cat: "volumetrics",
  kind: "shader",
  order: 2280,
  title: "スライス重ねによる体積描画",
  aka: ["Slice-Based Volume Rendering"],
  summary: "スライス法は体積を視線方向に直交する面の集まりとして描き、各面で密度を引いて合成することで積分を近似する。デモでは半透明の面が重なって塊に見える様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "面が少なく層状に見える", on: "面を重ねて体積らしくなる" },
  values: ["loop 4s", "count 48 · freq 9", "cycles 3 / loop · amp 0.315", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;
