/* 発光の脈動(呼吸する光) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "glow-pulse-light",
  cat: "shader-surface",
  kind: "shader",
  order: 160,
  title: "発光の脈動(呼吸する光)",
  aka: ["Glow Pulse", "呼吸する光"],
  summary: "発光する球の明るさと大きさが、呼吸のようにゆっくり膨らんで縮む。周りを照らす光も一緒に脈打つので、生き物や心臓のような存在感が出る。周期と膨らみ方で、穏やかにも不穏にもなる。",
  loop: 5,
  uses: ["ui", "game", "film"],
  impressions: ["calm", "dreamy"],
  compare: { off: "一定の明るさ", on: "呼吸のように脈打つ" },
  values: ["周期 5s · 明るさ 55〜100%", "level = 0.775+0.225·cos(2πt/5)", "球の半径 0.42〜0.5", "点光源 18"],
  related: ["color-changing-light", "neon-sign-flicker", "practical-lamp-dim"]
};
export default meta;
