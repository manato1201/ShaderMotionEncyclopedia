/* エコロケーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "echolocation-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 1240,
  title: "エコロケーション",
  aka: ["Echolocation", "反響定位", "音の波紋で見る"],
  summary: "音源から広がる球面の波面が物に当たった所だけが光り、波面が過ぎると残光を残して暗くなる。光ではなく音の到達時刻で形が浮かぶので、真っ暗な洞窟でも輪郭が順に読める。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "tense", "dreamy"],
  compare: { off: "通常の照明で見る", on: "音の波面が当たった所だけ光る" },
  values: ["波面 6s で 2 回", "到達半径 0→6", "残光 exp(-1.9·進み)", "音源は人物の頭"],
  related: ["ring-wave", "edge-glow-dissolve", "depth-fog"],
};
export default meta;
