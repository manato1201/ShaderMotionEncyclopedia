/* 浅水方程式の高さ場 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shallow-water-heightfield-equations",
  cat: "flow",
  kind: "shader",
  order: 2230,
  title: "浅水方程式の高さ場",
  aka: ["Shallow Water Equations"],
  summary: "浅水方程式は鉛直方向を平均化し、水面の高さと水平流量の保存から波の伝わりと岸での反射を求める。デモでは盛り上がりが波として広がり壁で跳ね返る様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "波が反射せず消える", on: "保存則で伝播と反射が起きる" },
  values: ["loop 6s", "count 81 · freq 13", "cycles 3 / loop · amp 0.36", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
