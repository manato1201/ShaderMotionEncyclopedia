/* 平面投影の影（影地図なしの鋭い影） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planar-projected-shadows",
  cat: "shader-light",
  kind: "shader",
  order: 470,
  title: "平面投影の影（影地図なしの鋭い影）",
  aka: ["Planar Projected Shadows"],
  summary: "地面が平面と決まっていれば、影は投影行列で直接描ける。影地図なしで輪郭の鋭い影が得られ、跳ぶキャラクターの接地感を安く出せる。",
  loop: 5,
  uses: ["game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "地面に影がなく浮いて見える", on: "投影された輪郭の影が付く" },
  values: ["跳躍の高さ 最大 1.1m", "影の伸び 約1.6–1.9倍", "光は左上・影は右へ倒れる"],
};
export default meta;
