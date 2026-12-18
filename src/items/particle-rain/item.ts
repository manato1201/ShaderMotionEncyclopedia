/* 雨の粒子(風で斜めに落ちる筋) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-rain",
  cat: "shader-weather",
  kind: "shader",
  order: 230,
  title: "雨の粒子(風で斜めに落ちる筋)",
  aka: ["Particle Rain", "雨", "斜めの雨筋"],
  summary: "雨粒は速く落ちるため、点ではなく落ちる向きに伸びた短い筋として描くと雨らしく見える。風があると筋全体が同じ角度に傾き、傾きのそろい方で風の強さが読める。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["calm", "tense"],
  compare: { off: "まっすぐ落ちる短い筋", on: "風で斜めに落ちる長い筋" },
  values: ["粒 1600 · 寿命 1.2s(6s で 5 周)", "落下 3.0m · 横ずれ 0.55m", "筋の長さ 0.22m · 太さ 0.008m", "差し色 #9fd8ff"],
  related: ["particle-snowfall", "wind-streaks", "particle-leaves", "water-ripple-rings"]
};
export default meta;
