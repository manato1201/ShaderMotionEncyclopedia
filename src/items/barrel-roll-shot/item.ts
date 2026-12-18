/* バレルロール(視線の軸で一回転) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "barrel-roll-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 10,
  title: "バレルロール(視線の軸で一回転)",
  aka: ["Barrel Roll", "ロール回転"],
  summary: "カメラの位置と視線の向きは変えず、視線の軸のまわりに 360° 回転させる。水平線が画面の中で回り、天地が一度ひっくり返って戻る。位置・画角・見る点だけでは作れず、上向きの回転が要る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["bold", "dreamy"],
  compare: { off: "小さな傾きの往復(±10°)", on: "バレルロール(360° 回転)" },
  values: ["ロール 0° → 360°", "回転 7.0s · ease", "位置・FOV 42° 一定", "off 傾き ±10°"],
  related: ["handheld-shake", "gimbal-orbit-tilt", "steadicam-glide", "pov-shot"]
};
export default meta;
