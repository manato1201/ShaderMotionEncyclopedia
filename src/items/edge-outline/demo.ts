/* 輪郭線(画面効果)。柱とマネキンの小さな舞台を描画先へ描き、その色・深度・法線の 3 枚から線を引いた絵を、舞台に立てた板に映す。
   比較の off は「線なし(描いたままの色)」、on は「深度・法線の段差に線」。小さな舞台のカメラはゆっくり左右に回り込む。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createOutlineMaterial, createOutlineTargets, renderOutlineInputs } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;
const RT_W = 800, RT_H = 500;

const demo: Demo = {
  id: "edge-outline",
  still: 1.4,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 45, focus: new THREE.Vector3(0, 1.2, 0) });

    // 小さな舞台(線を引く対象)。描画先へ描くだけで、本体の舞台には置かない
    const sub = new THREE.Scene();
    sub.background = new THREE.Color("#d9d3c7");
    sub.add(new THREE.HemisphereLight("#ffffff", "#8a8172", 1.6));
    const sun = new THREE.DirectionalLight("#fff4e6", 2.2);
    sun.position.set(-3, 5, 4);
    sub.add(sun);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(3.2, 96), S.mat.matte("#bfb6a6"));
    ground.rotation.x = -Math.PI / 2;
    sub.add(ground);
    const fig = S.props.figure("bone");
    fig.rotation.y = 0.3;
    const colL = S.props.column(2.2, 0.17);
    colL.position.set(-1.3, 0, -0.6);
    const colR = S.props.column(2.2, 0.17);
    colR.position.set(1.25, 0, -0.9);
    const crate = S.props.block(0.6, 0.6, 0.6, S.mat.ceramic("coral"));
    crate.position.set(0.75, 0, 0.45);
    crate.rotation.y = 0.6;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 32), S.mat.ceramic("stone"));
    ball.position.set(0.75, 0.82, 0.45);
    sub.add(fig, colL, colR, crate, ball);
    const subCam = new THREE.PerspectiveCamera(35, RT_W / RT_H, 0.1, 40);

    const rt = S.track(createOutlineTargets(RT_W, RT_H));
    // 小さな舞台の形(ジオメトリ)は本体のシーンの外なので、自分で破棄する
    S.track({ dispose: () => sub.traverse((o) => (o as THREE.Mesh).geometry?.dispose()) });

    // 板(③ 輪郭線のシェーダーを貼る)と、それを支える枠
    const mat = S.track(createOutlineMaterial(rt, subCam));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const W = 3.2, H = W * (RT_H / RT_W), cy = 1.42;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    board.position.set(0, cy, 0.045); // 枠の前の面(z = 0.03)より少し手前
    const frame = new THREE.Mesh(new RoundedBoxGeometry(W + 0.14, H + 0.14, 0.06, 3, 0.02), S.mat.metal("graphite"));
    frame.position.set(0, cy, 0);
    frame.castShadow = true;
    const legs = [-1, 1].map((s) => {
      const leg = S.props.block(0.06, cy - H / 2, 0.06, S.mat.metal("graphite"));
      leg.position.set(s * (W / 2 - 0.3), 0, -0.02);
      return leg;
    });
    const base = S.props.block(W + 0.4, 0.05, 0.5, S.mat.matte("graphite"));
    S.scene.add(board, frame, ...legs, base, S.props.mark(1.9, "coral"));

    S.camera.fov = 34;
    S.camera.position.set(0.55, 1.6, 4.35);
    S.target.set(0, 1.3, 0);

    return {
      update(t, on) {
        // 小さな舞台のカメラ(ループで左右に 1 往復)
        const a = Math.sin((t / LOOP) * TAU) * 0.55;
        subCam.position.set(Math.sin(a) * 5.2, 1.9, Math.cos(a) * 5.2);
        subCam.lookAt(0, 0.85, 0);
        subCam.updateMatrixWorld();
        u.uOutlineOn!.value = on ? 1 : 0;
        // ①② 色+深度と法線を描画先へ描く(t だけで決まる)
        renderOutlineInputs(S.renderer, sub, subCam, rt);
      },
      hud(t, on) {
        const a = Math.sin((t / LOOP) * TAU) * 0.55;
        return {
          tag: on ? "深度と法線の段差に線を引く" : "線なし(描いたままの色)",
          lines: [
            on ? `depth ${fmt.num(u.uDepthThreshold!.value, 3)} · normal ${fmt.num(u.uNormalThreshold!.value)} · width ${fmt.num(u.uLineWidth!.value, 1)}px` : "color のみ",
            `描画先 ${RT_W}×${RT_H} · 小さな舞台のカメラ ${fmt.deg((a * 180) / Math.PI)}`,
          ],
        };
      },
      uniforms: [
        { key: "uLineWidth", label: "線の太さ(画素)", min: 0.5, max: 3, step: 0.1, value: 2, digits: 1, apply: (v) => (u.uLineWidth!.value = v) },
        { key: "uDepthThreshold", label: "深度の差の基準", min: 0.005, max: 0.2, step: 0.005, value: 0.03, digits: 3, apply: (v) => (u.uDepthThreshold!.value = v) },
        { key: "uNormalThreshold", label: "法線の差の基準", min: 0.05, max: 1, step: 0.01, value: 0.35, digits: 2, apply: (v) => (u.uNormalThreshold!.value = v) },
      ],
    };
  },
};
export default demo;
