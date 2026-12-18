/* 車の塗装フレーク — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/car-paint-flake.glsl|.hlsl・houdini/car-paint-flake/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "深い青緑の車体を左右に振ると、塗装の中で細かい金属片が角度ごとにきらめき、表面にはスタジオの帯状の反射が滑る。off ではつや消しの単色で、形の起伏も読みにくい。",
  caution:
    "フレークは色のノイズではなく、向きの違う小さな鏡として扱う。セルごとに法線を散らし、ハーフベクトルに合ったセルだけ光らせる。クリアコートの反射はフレークより鋭く、別に足す。2 つを混ぜるとプラスチックに見える。",
  tips: [
    "フレークは 3D セルのハッシュで向きを散らした小さな鏡",
    "光るのはハーフベクトルに合ったセルだけ。全部光らせない",
    "クリアコートは鋭い反射+フレネルで、色の層とは分ける",
    "環境の帯(ソフトボックス)を反射に入れると車体らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "車体は側面プロファイルの押し出し。塗装シェーダーを車体とミラーに貼り(キャビンは別のガラス素材)、車を左右に振ってきらめきを見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。フレークは 3D セルのハッシュで法線を散らした小さな鏡、クリアコートは鋭い反射と環境の帯。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "フレークとクリアコートの計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・flake・clearcoat を出す",
        "Cd を発光に回すと、フレークのきらめきの分布が見える",
      ],
      notes:
        "グリッドを車体の面とみなし、セルのハッシュでフレークのきらめき glint と塗装色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
