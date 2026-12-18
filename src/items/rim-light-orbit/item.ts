/* リムライトの周回(輪郭の光が移る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rim-light-orbit",
  cat: "shader-light",
  kind: "shader",
  order: 530,
  title: "リムライトの周回(輪郭の光が移る)",
  aka: ["Rim Light Orbit", "輪郭光の移動"],
  summary: "被写体の後ろに置いた光を左右へ振ると、輪郭を縁取る明るい線が体の片側から反対側へ移っていく。正面は暗いまま輪郭だけが光るので、シルエットの形が際立つ。光の位置で輪郭の太さと側が決まる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["tense", "immersive"],
  compare: { off: "真後ろに固定", on: "後ろを左右へ振る" },
  values: ["方位 180°±63° · 往復 8s", "az = π+1.1·cos(2πt/8)", "点光源 22 · 水平距離 3.2", "正面の環境光 75%"],
  related: ["backlight-rise", "color-changing-light", "glow-pulse-light"]
};
export default meta;
