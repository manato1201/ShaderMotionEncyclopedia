/* ホログラム(走査線とフレネル) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hologram-scan.glsl|.hlsl・houdini/hologram-scan/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "マネキンの体に水平の細い縞がゆっくり上へ流れ、輪郭だけが強く光る。明るい帯が足元から頭へ 3 秒で通り過ぎる。加算で重ねているので、腕と胴が重なる所は明るく足され、向こう側の腕も透けて見える。ときどき一部の高さの帯だけが横へずれ、全体の明るさも細かく揺れる。",
  caution: "加算で深度を書かないので、ほかの半透明の物との前後関係は描く順番に左右される。明るい背景の上ではほとんど見えない(暗い舞台向き)。縞は高さ(ワールドの y)で決めているので、物を傾けると縞も一緒には傾かない。画面の縦の画素で縞を作る方法もあるが、その場合は画面の解像度で縞の本数が変わる。",
  tips: [
    "縞・フレネル・帯は足し算で混ぜる。掛け算にすると、どれか 1 つが 0 の所が真っ暗になる",
    "ちらつきや乱れは時刻のコマ番号(floor(t × 12) など)から作る。同じ時刻は同じ絵になり、録画やコマ送りでも崩れない",
    "影を落とさないようにする。光でできた像に影があると不自然",
    "足元に小さな発光の光源を置くと、どこから投影されているかが分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、毎コマ uTime に秒を入れる。setHologram で加算・深度なし・両面と、不透明の絵を切り替える(比較に使う)。マネキンの全部のメッシュに同じ素材を当てている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== common ==` の段の uTime・uHolo・hash11 は頂点とフラグメントの両方に入る。uHolo = 0 で不透明のふつうの陰影になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。加算の合成と深度を書かない設定はパイプラインの状態で行う前提。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Tube を置き、Primitive Type を Mesh、Radius 0.4・Height 2・Center の Y 1・Rows 401・Columns 48 にする",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・line_density・fresnel_power・loop・height_min・height_max を出す。再生すると縞と帯が動く",
      ],
      notes: "Houdini では画素ごとの縞の代わりに、点の属性で 3 つの項の値を確かめる(見た目はレンダーのシェーダーで作る)。hython(Houdini 22.0)で組んで cook し、高さ 2・line_density 10 で明るい縞が 20 本あること、正面の点の fresnel が 0 で真横の点が 0.8 より大きいこと、走査の帯がいちばん明るい高さが時刻 0.75 / 1.5 秒で 0.5 / 1.0 になることを確かめている(houdini/hologram-scan/build.py)。",
      verified: true,
    },
  },
};
export default notes;
