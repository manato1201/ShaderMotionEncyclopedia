/* 熱気と煙の上昇（熱浮力の対流） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "thermal-buoyancy-density-gradient",
  cat: "shader-vfx",
  kind: "shader",
  order: 200,
  title: "熱気と煙の上昇（熱浮力の対流）",
  aka: ["Thermal Buoyancy"],
  summary: "焚き火の熱で温まった空気は軽くなって上がり、煙と火の粉を巻き上げる。温度差から浮力を作ると、煙がまっすぐではなく渦を巻きながら立ち上る。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "浮力がなく煙が低く漂う", on: "熱い煙が渦を巻いて上昇する" },
  values: ["煙の粒子 160 個", "上昇速度 最大 約 1.4m/s", "off では上昇 約0.25m/s"],
};
export default meta;
