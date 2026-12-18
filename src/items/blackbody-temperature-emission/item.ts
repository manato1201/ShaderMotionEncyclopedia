/* 熱した金属の温度色(黒体放射) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blackbody-temperature-emission",
  cat: "shader-vfx",
  kind: "shader",
  order: 20,
  title: "熱した金属の温度色(黒体放射)",
  aka: ["Blackbody Emission"],
  summary: "熱した物体の色は温度だけで決まり、熱いほど白く明るく、冷めるほど赤く暗くなる。デモは鍛冶場で熱する鉄の棒で、温度場から色と明るさ(T^4)を決める。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "手付けの色・冷めても残る", on: "温度から色と明るさが決まる" },
  values: ["loop 4s", "850〜2850 K", "明るさ ∝ T^4"],
};
export default meta;
