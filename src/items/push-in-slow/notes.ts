/* ゆっくり寄る(プッシュイン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/push-in-slow.glsl|.hlsl・houdini/push-in-slow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では手前の柱が画面の端へ流れ、奥の輪との位置関係が変わっていく。off のズームでは被写体の大きさは同じように増えるのに、柱同士の重なりは最後まで変わらない。",
  caution: "寄りすぎると被写体の顔が画面いっぱいになり、圧迫感だけが残る。始まりと終わりの距離の比は 2〜3 倍が読みやすい。床の継ぎ目など、近づくことが分かる目印を置く。",
  tips: ["距離は smoothstep で変え、始まりと終わりをゆっくりにする", "ズームとの違いは視差。手前と奥に物を置くと一目で分かる", "画角を固定するので、被写体の大きさの変化は距離の逆数に比例する"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は距離 6.0→2.3 を smoothstep で補間し FOV 38° 固定。off は距離 6.0 固定で FOV 38°→15°(終わりの被写体の大きさがほぼそろう値)。",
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
        "Camera の tz に 6.0 → 2.3 のキーを打ち、補間は ease() にする(tx・ty も同じ割合で寄せる)",
        "Focal Length(focal)は 35 のまま変えない",
        "見る点の Null(0, 1.15, 0)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tz が 6.0 から 2.3 へ単調に減り、focal は 35 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
