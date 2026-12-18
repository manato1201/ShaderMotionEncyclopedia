/* 正弦の波紋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sine-ripple-vertex",
  cat: "shader-weather",
  kind: "shader",
  order: 340,
  title: "正弦の波紋",
  aka: ["Sine Ripple", "波紋", "頂点の波"],
  summary: "板の頂点を、中心からの距離で決まる正弦波で上下させ、水面に広がる波紋を作る。位相を進めると山の輪が外へ伝わり、距離で振幅を落とすと縁では静かに収まる。",
  loop: 5,
  uses: ["ui", "game", "film"],
  impressions: ["calm", "dreamy"],
  compare: { off: "平らな板", on: "中心から輪が広がる波紋" },
  values: ["y = sin(9r − 4πt/5) · 0.1 · exp(−0.55r)", "板 2.6 × 1.8 · 80 × 56 分割", "波の輪は 2.5s で 1 周ぶん進む", "中心の振幅 0.1"],
  related: ["vertex-wave-flag", "cloth-wave-sheet", "radial-ripple"]
};
export default meta;
