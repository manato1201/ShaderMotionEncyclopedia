/* エネルギーオーラ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "energy-aura",
  cat: "shader-sf",
  kind: "shader",
  order: 80,
  title: "エネルギーオーラ",
  aka: ["Energy Aura", "闘気", "オーラ"],
  summary: "キャラクターの周りに炎のように立ち上るエネルギーの膜。体の輪郭に沿った幅の包絡に、上昇するノイズで揺らした縁を掛け、内側ほど白く外側ほど色づくグラデーションにすると、力が噴き上がるオーラになる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "immersive"],
  compare: { off: "オーラなしの立ち姿", on: "炎のように立ち上るオーラ" },
  values: ["loop 6s", "強さ intensity 1.4", "上昇ノイズ 主3周期・副5周期/loop", "内 白 → 外 青紫"],
  related: ["plasma-sine", "hologram-scan"],
};
export default meta;
