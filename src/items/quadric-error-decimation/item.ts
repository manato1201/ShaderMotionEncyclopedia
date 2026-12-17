/* 二次誤差によるメッシュ簡略化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quadric-error-decimation",
  cat: "geometryproc",
  kind: "shader",
  order: 2050,
  title: "二次誤差によるメッシュ簡略化",
  aka: ["Quadric Error Metrics"],
  summary: "各頂点に元の面平面までの距離二乗の二次形式を持たせ、誤差の小さい辺から順に潰す。デモでは面数が減っていく中で、平らな所から先に消え、稜線が最後まで残る様子として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "面数の多い元メッシュ", on: "稜線を残して減らしたメッシュ" },
  values: ["loop 10s", "count 44 · freq 7", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
