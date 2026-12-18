/* 霧・水の中で光が指数的に弱まる(ベール・ランベルト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "beer-lambert-extinction",
  cat: "shader-weather",
  kind: "shader",
  order: 40,
  title: "霧・水の中で光が指数的に弱まる(ベール・ランベルト)",
  aka: ["Beer-Lambert Law", "指数減衰"],
  summary: "霧や水の中では、光は進む距離に対して指数的に弱まり、濃さと厚みの積が同じなら同じ暗さになる。桟橋の灯りを奥へ並べると、onでは遠い灯りほど滑らかに沈み、offの線形減衰では途中で急に消える。",
  loop: 10,
  uses: ["game", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "線形に暗くなり途中で消える", on: "指数減衰で滑らかに沈む" },
  values: ["loop 10s", "灯り 7基 · 間隔 1.6", "σ 0.34 / 単位距離"],
};
export default meta;
