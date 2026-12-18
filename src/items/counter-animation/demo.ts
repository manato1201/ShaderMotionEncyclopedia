/* カウンターアニメーション。比較の off は「数値が一瞬で最終値になる」、on は「数え上げて桁が跳ねる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, TARGET, progressAt, valueAt, popAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "counter-animation",
  still: 1.3,
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.0, 0) });

    // 数字の板(Canvas テクスチャ)
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext("2d")!;
    const tex = S.track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    const board = S.props.block(3.1, 1.35, 0.14, S.mat.matte("ink"));
    board.position.set(0, 1.35, -0.55);
    S.scene.add(board);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.1), faceMat);
    face.position.set(0, 2.02, -0.47);
    S.scene.add(face);
    let lastText = "";
    const draw = (text: string) => {
      if (text === lastText) return;
      lastText = text;
      ctx.clearRect(0, 0, 1024, 384);
      ctx.fillStyle = "#ffd34d";
      ctx.font = "900 210px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(255,160,40,0.85)";
      ctx.shadowBlur = 34;
      ctx.fillText(text, 512, 178);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#9fd8ff";
      ctx.font = "700 54px system-ui, sans-serif";
      ctx.fillText("SCORE", 512, 322);
      tex.needsUpdate = true;
    };
    draw("0");
    // 進行バー
    const barBg = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 0.06), S.mat.matte("graphite"));
    barBg.position.set(0, 1.12, -0.46);
    S.scene.add(barBg);
    const barFill = new THREE.Mesh(new THREE.BoxGeometry(1, 0.11, 0.07), S.mat.glow("amber", 1.9));
    barFill.position.set(-1.35, 1.12, -0.45);
    S.scene.add(barFill);
    // 飛び込むコイン
    const coins: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 28), S.mat.metal("#f2b705"));
      coin.castShadow = true;
      S.scene.add(coin);
      coins.push(coin);
    }
    const chest = S.props.block(0.85, 0.55, 0.6, S.mat.ceramic("#8a5a33"));
    chest.position.set(1.55, 0.02, 0.55);
    S.scene.add(chest);
    const chestLid = S.props.block(0.9, 0.22, 0.64, S.mat.ceramic("#a06a3a"));
    chestLid.position.set(1.55, 0.57, 0.55);
    S.scene.add(chestLid);
    S.scene.add(S.props.mark(1.8, "amber"));

    S.camera.fov = 38;
    S.camera.position.set(1.7, 2.2, 4.9);
    S.target.set(0, 1.45, -0.3);
    return {
      update(t, on) {
        const prog = progressAt(t, on);
        const val = valueAt(t, on);
        draw(val.toLocaleString("en-US"));
        const pop = popAt(t, on);
        face.scale.set(pop, pop, 1);
        barFill.scale.x = Math.max(0.001, prog * 2.66);
        barFill.position.x = -1.33 + (prog * 2.66) / 2;
        coins.forEach((coin, i) => {
          const start = i * 0.16;
          const ph = (((t % LOOP) + LOOP) % LOOP);
          const u = on ? Math.min(1, Math.max(0, (ph - start) / 0.85)) : 1;
          const e = 1 - Math.pow(1 - u, 2);
          const sx = 1.55 + Math.sin(i * 2.4) * 0.25;
          const sy = 0.85;
          const tx = -1.15 + (i % 6) * 0.16;
          const ty = 0.16 + Math.floor(i / 6) * 0.05;
          coin.position.set(
            sx + (tx - sx) * e,
            sy + (ty - sy) * e + Math.sin(e * Math.PI) * 0.85,
            0.55 + (0.75 - 0.55) * e,
          );
          coin.rotation.set(Math.PI / 2.3, 0, e * Math.PI * 4 + i);
          coin.visible = u > 0;
        });
      },
      hud(t, on) {
        const val = valueAt(t, on);
        const prog = progressAt(t, on);
        return {
          tag: on ? "数え上げて桁が跳ねる" : "数値が一瞬で最終値になる",
          lines: [
            `表示 ${val.toLocaleString("en-US")} / ${TARGET.toLocaleString("en-US")}`,
            on ? `進行 ${fmt.pct(prog)} · easeOut` : "進行 100% · アニメーションなし",
          ],
        };
      },
    };
  },
};
export default demo;
