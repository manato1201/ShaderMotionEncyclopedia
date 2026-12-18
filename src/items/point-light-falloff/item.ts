/* 点光源の距離減衰(逆二乗) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "point-light-falloff",
  cat: "shader-light",
  kind: "shader",
  order: 490,
  title: "点光源の距離減衰(逆二乗)",
  aka: ["Point Light", "逆二乗減衰", "距離減衰"],
  summary: "光源からの距離の 2 乗で明るさを割り、近い所だけが強く照らされる様子を作る。分母の +0.04 が効かない十分遠い所では距離が 2 倍で明るさは約1/4になり、壁に光の溜まりができる。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["tense", "calm"],
  compare: { off: "距離によらない平行光", on: "1/d² の距離減衰" },
  values: ["intensity 3.0 · ambient 0.02(+下駄 0.38)", "attenuation = I / (d² + 0.04)", "距離 2 倍で約1/4(d が大きいとき)", "光源 左右 ±1.4 / 8s"],
  related: ["spot-light-cone", "area-light-softbox", "lambert-diffuse"]
};
export default meta;
