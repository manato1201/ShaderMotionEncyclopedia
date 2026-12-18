/* 柔らかい影（接地は硬く、離れるほどぼける） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pcss-blocker-penumbra",
  cat: "shader-light",
  kind: "shader",
  order: 450,
  title: "柔らかい影（接地は硬く、離れるほどぼける）",
  aka: ["Percentage-Closer Soft Shadows"],
  summary: "ボールが地面に近い所では影の縁が硬く、離れるほど半影が広がってぼける。遮蔽物までの距離でぼけ幅を決める PCSS の考え方で、影が自然に地面へ馴染む。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "どこも同じぼけ幅の影", on: "接地は硬く離れると柔らかい影" },
  values: ["ボール半径 0.55m", "高さ 0.55-1.9m で上下", "半影幅は距離に比例"],
};
export default meta;
