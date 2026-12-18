/* カールノイズの粒子 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "curl-particles",
  cat: "shader-vfx",
  kind: "shader",
  order: 60,
  title: "カールノイズの粒子",
  aka: ["Curl Noise", "発散しない流れ", "煙の粒子", "渦の粒子"],
  summary: "3 つのノイズを並べたベクトルの回転(curl)を流れの場にして、立ちのぼる粒をずらす。回転の場は湧き出しも吸い込みもないので、粒が 1 か所に固まらず、煙のように渦を巻いて流れる。位置は時間から閉じた式で決める。",
  loop: 8,
  uses: ["game", "film", "ui"],
  impressions: ["dreamy", "calm"],
  compare: { off: "ノイズの勾配で押す(集まる)", on: "回転の場で運ぶ(curl)" },
  values: ["offset = curl ψ × 0.7 m × age", "freq 1.3 · 中心差分 e = 0.05", "寿命 4s(8s で 2 周)", "1600 粒"],
  related: ["flow-map", "domain-warp", "shatter-burst"]
};
export default meta;
