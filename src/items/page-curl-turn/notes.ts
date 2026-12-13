/* ページめくり(紙が捲れて替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/page-curl-turn.glsl|.hlsl・houdini/page-curl-turn/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "青緑のページが右端から丸まって捲れ、裏側の色を見せながら左へ進み、後ろの台座の部屋が現れる。捲れた部分は円筒に沿って曲がるので、平らなワイプと違って曲面の陰影が読める。off ではページが出ず場面だけ替わる。",
  caution: "捲れの半径を小さくしすぎると紙が鋭く折れて、大きくしすぎると布のようにたるむ。ここでは半径 0.35 で固定している。ページの表の絵は様式化した模様なので、実写の場面を貼る場合はテクスチャに差し替える。",
  tips: [
    "折り目より右の頂点を円筒に巻き付ける式で曲げると、紙らしい捲れになる",
    "裏側の色を表と変えると、捲れていることが一目で分かる",
    "頂点は横方向に細かく分割する。ここでは 64 分割で曲面を滑らかにしている",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "平面の頂点を CPU で円筒に巻き付けて曲げ、表裏で色を変えるシェーダーを当てる。折り目の位置は ease 済みの進行 pe だけで決まる。off はページを隠してカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは折り目の位置で色を切り替え、捲れた帯を裏側の色で表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "画面空間の近似。折り目より左を場面 A、右を場面 B とし(戻りでも同じ)、帯の部分を裏側の色で塗る。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=次の場面)と f@amount(sin の山)を Cd に使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
