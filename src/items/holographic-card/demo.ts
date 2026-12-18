/* キラカード(ホログラム箔)。台に立てたトレーディングカードを傾け、虹色の箔ときらめきを見せる。
   比較の off は「つや消しのカード」、on は「角度で虹色に光る箔」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { canvas, pictureTexture, paintDusk } from "../../kit/scenery";
import { seeded } from "../../kit/painting";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** カードの絵: 夕景の窓・金枠・星・名前と説明の帯(文字は帯で表す) */
function paintCard(): HTMLCanvasElement {
  const [cv, c] = canvas(640, 896);
  const rnd = seeded(5511);
  const bg = c.createLinearGradient(0, 0, 0, 896);
  bg.addColorStop(0, "#2a2350");
  bg.addColorStop(0.6, "#4a2a5e");
  bg.addColorStop(1, "#1c1838");
  c.fillStyle = bg;
  c.fillRect(0, 0, 640, 896);
  // 模様の斜め線
  c.strokeStyle = "rgba(255,220,150,0.10)";
  c.lineWidth = 2;
  for (let i = -8; i < 16; i++) {
    c.beginPath();
    c.moveTo(i * 64, 896);
    c.lineTo(i * 64 + 420, 0);
    c.stroke();
  }
  // 絵の窓(夕景)
  c.save();
  c.beginPath();
  c.roundRect(48, 118, 544, 400, 18);
  c.clip();
  c.drawImage(paintDusk(1088, 800), 48, 118, 544, 400);
  c.restore();
  c.strokeStyle = "#e8c46a";
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(48, 118, 544, 400, 18);
  c.stroke();
  // 名前の帯と星
  c.fillStyle = "rgba(16,12,36,0.85)";
  c.beginPath();
  c.roundRect(40, 36, 560, 62, 14);
  c.fill();
  c.strokeStyle = "rgba(232,196,106,0.8)";
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = "#f4e3b2";
  c.fillRect(68, 58, 250, 18);
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 34;
    c.fillStyle = "#ffd76a";
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 === 0 ? 13 : 5.5;
      const px = x + Math.cos(a) * rr;
      const py = 67 + Math.sin(a) * rr;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }
  // 説明の帯(行の長さをばらす)
  c.fillStyle = "rgba(240,236,255,0.92)";
  c.beginPath();
  c.roundRect(48, 548, 544, 250, 16);
  c.fill();
  c.fillStyle = "#3a3560";
  for (let row = 0; row < 6; row++) {
    c.fillRect(76, 582 + row * 34, 300 + rnd() * 190, 13);
  }
  c.fillStyle = "#b03a5e";
  c.beginPath();
  c.arc(320, 848, 26, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#ffe9a8";
  c.beginPath();
  c.arc(320, 848, 15, 0, Math.PI * 2);
  c.fill();
  // 外枠
  c.strokeStyle = "#e8c46a";
  c.lineWidth = 10;
  c.beginPath();
  c.roundRect(10, 10, 620, 876, 34);
  c.stroke();
  return cv;
}

const demo: Demo = {
  id: "holographic-card",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.5, focus: new THREE.Vector3(0, 1.5, 0) });
    const picture = S.track(pictureTexture(paintCard(), false));
    const mat = S.track(createMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const ped = S.props.pedestal(0.85, 0.42, "amber");
    const top = ped.userData.top as number;
    const card = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.17), mat);
    face.position.y = 1.16;
    const back = S.props.block(1.6, 2.22, 0.035, S.mat.ceramic("#2a2350"));
    back.position.set(0, 0.05, -0.03);
    const stand = S.props.block(0.7, 0.09, 0.34, S.mat.metal("graphite"));
    stand.position.set(0, 0, 0.02);
    card.add(face, back, stand);
    card.position.y = top;
    S.scene.add(ped, card, S.props.mark(1.05, "amber"));
    // 予備のカードを斜めに伏せて置く
    const spare = S.props.block(1.1, 0.03, 1.54, S.mat.ceramic("#4a2a5e"));
    spare.position.set(1.55, 0.02, 0.75);
    spare.rotation.y = -0.5;
    S.scene.add(spare);

    S.camera.fov = 34;
    S.camera.position.set(0.9, 2.0, 5.0);
    S.target.set(0, 1.55, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        card.rotation.y = Math.sin((t / LOOP) * Math.PI * 2) * 0.42;
        card.rotation.x = Math.sin((t / LOOP) * Math.PI * 4) * 0.05;
      },
      hud(t, on) {
        const tilt = Math.sin((t / LOOP) * Math.PI * 2) * 24;
        return {
          tag: on ? "角度で虹色に光る箔" : "つや消しのカード",
          lines: [
            `傾き ${fmt.deg(tilt)} · 8s で往復`,
            on ? `箔 amount ${fmt.num(u.uAmount!.value)} · きらめき ${fmt.num(u.uSparkle!.value)}` : "箔なし",
          ],
        };
      },
      select: [ped],
      uniforms: [
        { key: "uAmount", label: "箔の強さ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uSparkle", label: "きらめき", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uSparkle!.value = v) },
      ],
    };
  },
};
export default demo;
