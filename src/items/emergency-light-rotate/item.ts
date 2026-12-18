/* 回転灯(警報の光が壁を巡る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "emergency-light-rotate",
  cat: "shader-light",
  kind: "shader",
  order: 230,
  title: "回転灯(警報の光が壁を巡る)",
  aka: ["Rotating Beacon", "パトライト"],
  summary: "回転灯の中の反射板が回ると、強い光の束が壁と床を周期的に巡る。光源そのものは止まっていて、照らす方向だけが一定の速さで回るので、警報や注意を引く場面の合図になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "bold"],
  compare: { off: "点灯したまま固定", on: "光の束が回る" },
  values: ["回転 6s で 1 周", "主光束 半角 18° · 副 35%", "回転灯の高さ 2.3", "赤 #ff4030"],
  related: ["laser-beam-sweep", "strobe-pulse", "sweeping-searchlight"]
};
export default meta;
