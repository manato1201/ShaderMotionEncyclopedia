/* バレルロール(視線の軸で一回転) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/barrel-roll-shot.glsl|.hlsl・houdini/barrel-roll-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では壁の横線が斜めになり、逆さまを経て元の水平に戻る。被写体の位置は中心のまま変わらない。off の小さな傾きでは、不安な感じだけが残る。",
  caution: "一回転は強い演出で、酔いや混乱を招きやすい。回転の速さは一定より、始まりと終わりをゆっくりにする方が読みやすい。水平の目安がない画面では回転が伝わらない。",
  tips: ["回転は上向きベクトルを視線の軸のまわりに回して作る(camera.up)", "水平線の目安(壁の横線など)があると、回転の角度が読める", "360° 回すと元の絵に戻るので、ループの頭と尻が自然につながる"],
  methods: {
    three: {
      lang: "ts",
      notes: "位置と見る点は固定し、camera.up を視線の軸のまわりに 0°→360° 回す。ビューアの約束(位置・画角・見る点)だけでは水平線を回せないため、この項目では up も決めている。",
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
        "Camera を (0, 1.5, 4.8) に置き、向きは既定(-Z 方向)のままにする",
        "rz に 0 → -360 のキーを打ち、補間は ease() にする。Look At は使わない(向きが上書きされるため)",
        "位置と focal は変えない",
      ],
      notes: "build.py はカメラを組み、rz が 0 から -360 へ回り、位置は固定のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
