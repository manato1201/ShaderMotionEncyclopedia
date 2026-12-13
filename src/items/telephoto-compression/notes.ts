/* 望遠の圧縮(奥行きが詰まる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/telephoto-compression.glsl|.hlsl・houdini/telephoto-compression/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では奥の柱と輪が被写体のすぐ後ろにあるように大きく見え、列が一枚の壁のように重なる。off の広角では柱の間隔が開き、奥の輪は小さく遠くに見える。被写体の大きさは両方でほぼ同じ。",
  caution: "圧縮が強いと空間の広さが伝わらず、被写体が背景に張り付いて見える。霧や明るさの差で奥行きを補うと読みやすくなる。",
  tips: ["被写体の大きさをそろえて比べると、違いは背景の大きさだけに現れる", "圧縮の強さは「被写体までの距離」と「背景までの距離」の比で決まる", "柱や街灯など等間隔の物を奥に並べると、詰まり具合が読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は FOV 14°・前後 z 16.0→13.5、off は FOV 46°・z 4.6→3.9。どちらも被写体の見える高さがほぼそろうように距離を決めている。",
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
        "Camera を遠く(tz 16.0 → 13.5)に置き、focal を 120 にして被写体の大きさを戻す",
        "見る点の Null(0, 1.2, -1.0)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tz が 16.0 から 13.5 へ寄り、focal は 120 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
