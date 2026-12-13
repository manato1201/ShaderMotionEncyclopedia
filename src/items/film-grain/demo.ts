/* フィルムの粒子。小さな舞台を描画先へ描き、その絵に GLSL を掛けた板を置く。
   比較の off は「なし」、on は「時間で変わる粒状のノイズ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFilmGrainMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "film-grain",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1, 0) });

    // 内側の舞台: 暗い球から明るい球まで並べ、暗部で粒が目立つことを見せる
    const inner = new THREE.Scene();
    inner.background = new THREE.Color("#141a22");
    const innerCam = new THREE.PerspectiveCamera(40, 1024 / 640, 0.1, 50);
    innerCam.position.set(0, 0.4, 5.2);
    innerCam.lookAt(0, 0, 0);
    inner.add(new THREE.HemisphereLight(0xdfe8ff, 0x222222, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    inner.add(key);
    const orbs: THREE.Mesh[] = [];
    const shades = ["#232830", "#3a414c", "#6b7482", "#aab2bd", "#e4dfd6"];
    shades.forEach((c, i) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 48, 32),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }),
      );
      orb.position.set(-1.9 + i * 0.95, 0, 0);
      inner.add(orb);
      orbs.push(orb);
    });

    const rt = S.track(new THREE.WebGLRenderTarget(1024, 640));
    const mat = S.track(createFilmGrainMaterial(rt.texture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), mat);
    plate.position.y = 1.05;
    S.scene.add(plate);

    S.camera.fov = 32;
    S.camera.position.set(0, 1.25, 4.4);
    S.target.set(0, 1.05, 0);

    return {
      update(t, on) {
        const a = (t / 6) * TAU; // 6 秒で 1 周(頭と尻で一致)
        orbs.forEach((orb, i) => {
          orb.position.y = Math.sin(a + i * (TAU / 5)) * 0.12;
        });
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const prev = S.renderer.getRenderTarget();
        S.renderer.setRenderTarget(rt);
        S.renderer.render(inner, innerCam);
        S.renderer.setRenderTarget(prev);
      },
      hud(_t, on) {
        return {
          tag: on ? "時間で変わる粒状のノイズ" : "なし",
          lines: [
            `amount ${fmt.num(u.uAmount!.value)} · fps ${fmt.num(u.uFps!.value, 0)}`,
          ],
        };
      },
      select: [plate],
      dispose() {
        inner.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry.dispose();
            (mesh.material as THREE.Material).dispose();
          }
        });
      },
      uniforms: [
        { key: "uAmount", label: "粒の強さ", min: 0, max: 0.4, step: 0.01, value: 0.14, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uFps", label: "コマ数/秒", min: 4, max: 60, step: 1, value: 24, digits: 0, apply: (v) => (u.uFps!.value = v) },
      ],
    };
  },
};
export default demo;
