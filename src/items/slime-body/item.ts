/* スライム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slime-body",
  cat: "shader-vfx",
  kind: "shader",
  order: 170,
  title: "スライム",
  aka: ["Slime", "スライム", "ゼリー状の体"],
  summary: "半透明でぷるぷる震える塊は、体積を保ったまま潰れて膨らむ変形と、縁が光るフレネル、内部の気泡で表現する。表面だけ滑らかに光らせ、内部に少し色の濃淡を入れると、液体と固体の間の質感になる。",
  loop: 4,
  uses: ["game", "film", "ui"],
  impressions: ["soft", "brisk"],
  compare: { off: "硬い不透明な球", on: "半透明で震え、縁が光る" },
  values: ["loop 4s", "潰れ ±18% · 横は逆に 約±10%", "レイマーチ 72 歩 · 距離関数の滑らかな和", "厚みで色を深くし、内部に気泡", "跳ね 4s に 2 回"],
  related: ["jelly-wobble", "squash-stretch", "refraction-glass"]
};
export default meta;
