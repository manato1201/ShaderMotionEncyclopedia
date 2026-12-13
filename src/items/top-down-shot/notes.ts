/* 真上から見る(トップダウン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/top-down-shot.glsl|.hlsl・houdini/top-down-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では床の輪と箱の並びが図面のように見え、人の影が真横に伸びる。off の目の高さでは手前の箱が奥を隠し、配置の全体は読めない。",
  caution: "真上では高さの情報が消え、物の上下関係が分からなくなる。カメラが真下を向くと向きの基準(上方向)が定まらないので、少しだけずらして置くのが実務的。",
  tips: ["真上から少しだけずらす(z 0.7)と、向きが安定し影の方向も読める", "床に輪や格子など、配置の目安になる模様を置く", "ゆっくり下がりながら横へ動くと、図面が立体に戻る瞬間が作れる"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は高さ 7.5→5.6、x -1.2→1.2、z 0.7 固定で真下の原点を見る。off は目の高さ 1.6 から同じ距離感で見る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カメラの位置・見る点・画角を頂点シェーダーの中で時間から求め、ビュー行列と射影行列を組み立てる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。射影は D3D の深度 0..1 に合わせてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera を被写体の真上近く(tx -1.2 → 1.2、ty 7.5 → 5.6、tz 0.7)に置き、キーで下がりながら横へ動かす",
        "見る点の Null(0, 0, 0)を Look At に指定する。真上ちょうどを避けて tz を 0.7 ずらすと向きが安定する",
      ],
      notes: "build.py はカメラを組み、ty が 7.5 から 5.6 へ下がり、tz は 0.7 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
