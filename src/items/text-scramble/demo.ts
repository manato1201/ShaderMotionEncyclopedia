/* テキストスクランブル。夜の看板の文字が記号に化けながら左から確定していく。
   比較の off は「ただ浮かび上がる文字」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TEXT_SCRAMBLE_LOOP, scrambleState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "text-scramble",
  still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 40, keyIntensity: 1.2, env: 0.15, focus: new THREE.Vector3(0, 1.6, -0.6) });
    // 看板(枠と支柱)と画面
    const board = S.props.block(4.3, 1.45, 0.14, S.mat.matte("#141a20"));
    board.position.set(0, 1.05, -0.85);
    S.scene.add(board);
    for (const x of [-1.7, 1.7]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.15, 14), S.mat.metal("graphite"));
      post.position.set(x, 0.57, -0.85);
      post.castShadow = true;
      S.scene.add(post);
    }
    const canvas = document.createElement("canvas");
    canvas.width = 1536;
    canvas.height = 420;
    const tex = S.track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.05, 1.11),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
    );
    screen.position.set(0, 1.78, -0.77);
    S.scene.add(screen);
    // スポットライトと人影
    for (const x of [-1.9, 1.9]) {
      const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 18), S.mat.metal("graphite"));
      lamp.position.set(x, 2.78, -0.55);
      lamp.rotation.x = 0.7;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), S.mat.glow("#bfefff", 3));
      bulb.position.set(x, 2.70, -0.48);
      S.scene.add(lamp, bulb);
    }
    const figure = S.props.figure("ink");
    figure.scale.setScalar(0.88);
    figure.position.set(1.35, 0, 0.55);
    figure.rotation.y = Math.PI - 0.3;
    S.scene.add(figure);

    S.camera.fov = 37;
    S.camera.position.set(0.4, 1.8, 4.6);
    S.target.set(0, 1.65, -0.6);
    let scrambleRate = 18;
    let resolveAmt = 1;
    let lastKey = "";
    const draw = (t: number, on: boolean) => {
      const st = scrambleState(t, on, scrambleRate, resolveAmt);
      const key = `${st.text}|${st.alpha.toFixed(2)}|${on}`;
      if (key === lastKey) return st;
      lastKey = key;
      const g = canvas.getContext("2d")!;
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.fillStyle = "#0b1016";
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.strokeStyle = "rgba(63,216,199,0.55)";
      g.lineWidth = 5;
      g.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);
      g.font = "700 168px ui-monospace, Menlo, Consolas, monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.globalAlpha = st.alpha;
      g.shadowColor = "rgba(63,216,199,0.85)";
      g.shadowBlur = 26;
      g.fillStyle = on && st.resolved < st.total ? "#9fe8e2" : "#f4fbff";
      g.fillText(st.text, canvas.width / 2, canvas.height / 2 + 6);
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      tex.needsUpdate = true;
      return st;
    };
    return {
      update(t, on) { draw(t, on); },
      hud(t, on) {
        const st = scrambleState(t, on, scrambleRate, resolveAmt);
        return {
          tag: on ? "化けながら確定する文字" : "ただ浮かび上がる文字",
          lines: [
            `t ${fmt.sec(t % TEXT_SCRAMBLE_LOOP)} / ${TEXT_SCRAMBLE_LOOP}s · コマ ${st.frame}`,
            on ? `確定 ${st.resolved} / ${st.total}字 · 入れ替え ${fmt.num(scrambleRate, 0)}回/秒` : `不透明度 ${fmt.pct(st.alpha)}`,
          ],
        };
      },
      select: [screen],
      uniforms: [
        { key: "scrambleRate", label: "入れ替えの速さ(回/秒)", min: 6, max: 36, step: 2, value: 18, digits: 0, apply: (v) => (scrambleRate = v) },
        { key: "resolveAmt", label: "確定の速さ", min: 0.5, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (resolveAmt = v) },
      ],
    };
  },
};
export default demo;
