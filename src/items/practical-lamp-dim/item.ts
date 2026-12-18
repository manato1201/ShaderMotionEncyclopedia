/* 卓上ランプの調光(暗くなるほど赤みが増す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "practical-lamp-dim",
  cat: "shader-light",
  kind: "shader",
  order: 500,
  title: "卓上ランプの調光(暗くなるほど赤みが増す)",
  aka: ["Lamp Dimmer", "実用光の調光"],
  summary: "画面の中のランプそのものが光源になる実用光は、調光で暗くすると色も暖かく寄っていく。明るさと色を一緒に動かすと、白熱灯のフィラメントが冷えていく感じが出る。室内の夜の場面の基本。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "全開で一定", on: "絞って色も暖かく" },
  values: ["明るさ 18〜100% · 8s", "色 #ffd9a8 → #ff8a3c", "点光源 16 · 電球の高さ 1.55", "三角波で往復"],
  related: ["glow-pulse-light", "neon-sign-flicker", "window-light-move"]
};
export default meta;
